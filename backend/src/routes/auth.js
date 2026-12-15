import { Router } from 'express';
import { z } from 'zod';
import { client } from '../config/database.js';
import {
    accessToken, browserToken, clearSession, isBrowser, sendSession
} from '../config/session.js';

const router = Router();
const email = z.string().trim().email().max(254);
const password = z.string().min(12).max(128).refine(value => Buffer.byteLength(value) <= 72, {
    message: 'Password must be at most 72 bytes'
});
const currentPassword = z.string().min(1).max(128);
const credentials = z.object({ email, password: currentPassword }).strict();
const newCredentials = credentials.extend({ password });
const token = z.string().min(1).max(8192);
const tokenHash = z.string().min(1).max(512);

router.use((_, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

function fail(res, status) {
    return res.status(status).json({ error: 'Request failed' });
}

function redirect(path, configured) {
    const origin = process.env.APP_ORIGIN;
    if (origin) return new URL(path, origin).href;
    // Retain the existing server-side reset setting for API-only installations.
    return configured;
}

router.post('/register', async (req, res) => {
    const input = newCredentials.parse(req.body);
    const emailRedirectTo = redirect('/verify-email');
    const { error } = await client().auth.signUp({
        ...input,
        ...(emailRedirectTo && { options: { emailRedirectTo } })
    });
    if (error) return fail(res, error.status === 429 ? 429 : 400);
    res.status(202).json({ message: 'Check your email for verification' });
});

router.post('/verify', async (req, res) => {
    const { token_hash } = z.object({ token_hash: tokenHash }).strict().parse(req.body);
    const db = client();
    const { data, error } = await db.auth.verifyOtp({ token_hash, type: 'email' });
    if (error || !data.user?.email_confirmed_at) return fail(res, 401);
    if (data.session) await db.auth.signOut({ scope: 'local' });
    return res.status(204).end();
});

router.post('/login', async (req, res) => {
    const { remember, ...input } = credentials.extend({
        password: currentPassword.min(12), remember: z.boolean().optional()
    }).parse(req.body);
    const { data, error } = await client().auth.signInWithPassword(input);
    if (error || !data.session || !data.user?.email_confirmed_at) return fail(res, 401);
    return sendSession(req, res, data.session, remember ?? false);
});

router.post('/forgot-password', async (req, res) => {
    const input = z.object({ email }).strict().parse(req.body);
    const redirectTo = redirect('/reset-password', process.env.PASSWORD_RESET_REDIRECT_URL);
    if (!redirectTo) return fail(res, 503);
    const { error } = await client().auth.resetPasswordForEmail(input.email, { redirectTo });
    if (error && (!error.status || error.status >= 500)) return fail(res, 503);
    return res.status(202).json({ message: 'If the account exists, a reset email will be sent.' });
});

router.post('/refresh', async (req, res) => {
    const value = isBrowser(req) ? browserToken(req, 'refresh') : req.body?.refresh_token;
    if (!value && isBrowser(req)) return fail(res, 401);
    const refresh_token = token.parse(value);
    const { data, error } = await client().auth.refreshSession({ refresh_token });
    if (error || !data.session || !data.user?.email_confirmed_at) {
        if (error && (!error.status || error.status >= 500)) return fail(res, 503);
        if (isBrowser(req)) clearSession(res);
        return fail(res, 401);
    }
    return sendSession(req, res, data.session);
});

router.post('/logout', async (req, res) => {
    const jwt = accessToken(req);
    const db = client();
    const refreshToken = browserToken(req, 'refresh');
    if (jwt) {
        const { error } = await db.auth.admin.signOut(jwt, 'local');
        if (error && ![401, 403, 404].includes(error.status)) return fail(res, 503);
        if (!error) {
            if (isBrowser(req)) clearSession(res);
            return res.status(204).end();
        }
    }
    if (refreshToken) {
        const { data, error } = await db.auth.refreshSession({ refresh_token: refreshToken });
        if (error && (!error.status || error.status >= 500)) return fail(res, 503);
        if (data.session) {
            const result = await db.auth.signOut({ scope: 'local' });
            if (result.error) return fail(res, 503);
        }
    }
    if (isBrowser(req)) clearSession(res);
    return res.status(204).end();
});

router.post('/change-password', async (req, res) => {
    const jwt = accessToken(req);
    if (!jwt) return fail(res, 401);
    const input = z.object({ current_password: currentPassword, new_password: password }).strict().parse(req.body);
    if (input.current_password === input.new_password) return fail(res, 400);
    const db = client();
    const { data, error } = await db.auth.getUser(jwt);
    if (error || !data.user?.email_confirmed_at) return fail(res, 401);
    const login = await db.auth.signInWithPassword({ email: data.user.email, password: input.current_password });
    if (login.error || !login.data.session) return fail(res, 401);
    const result = await db.auth.updateUser({ password: input.new_password });
    await db.auth.signOut({ scope: 'local' });
    if (result.error) return fail(res, 400);
    return res.json({ message: 'Password changed successfully' });
});

router.post('/reset-password', async (req, res) => {
    const input = z.object({ token_hash: tokenHash, new_password: password }).strict().parse(req.body);
    const db = client();
    const { data, error } = await db.auth.verifyOtp({ token_hash: input.token_hash, type: 'recovery' });
    if (error || !data.session || !data.user?.email_confirmed_at) return fail(res, 401);
    const updated = await db.auth.updateUser({ password: input.new_password });
    if (updated.error) {
        await db.auth.signOut({ scope: 'local' });
        return fail(res, 400);
    }
    const signOut = await db.auth.signOut({ scope: 'global' });
    if (isBrowser(req)) clearSession(res);
    return res.json({ message: 'Password reset successfully', sessions_revoked: !signOut.error });
});

export default router;
