import { Router } from 'express';
import { z } from 'zod';
import { client } from '../config/database.js';

const router = Router();

const email = z.string().trim().email().max(254);
const password = z.string().min(12).max(128);
const token = z.string().min(1).max(8192);

function fail(res, status) {
    return res.status(status).json({
        error: 'Request failed'
    });
}

// Forgot password
router.post('/forgot-password', async (req, res) => {
    const input = z.object({
        email
    }).strict().parse(req.body);

    const redirectTo = process.env.PASSWORD_RESET_REDIRECT_URL;

    if (!redirectTo) {
        return fail(res, 503);
    }

    const { error } = await client().auth.resetPasswordForEmail(
        input.email,
        { redirectTo }
    );

    if (error) {
        return fail(res, 503);
    }

    return res.status(202).json({
        message: 'If the account exists, a reset email will be sent.'
    });
});

// Refresh session
router.post('/refresh', async (req, res) => {
    const input = z.object({
        refresh_token: token
    }).strict().parse(req.body);

    const { data, error } =
        await client().auth.refreshSession({
            refresh_token: input.refresh_token
        });

    if (error || !data.session) {
        return fail(res, 401);
    }

    return res.json({
        session: data.session
    });
});

// Change password
router.post('/change-password', async (req, res) => {
    const accessToken =
        /^Bearer (\S+)$/.exec(
            req.headers.authorization || ''
        )?.[1];

    if (!accessToken) {
        return fail(res, 401);
    }

    const input = z.object({
        current_password: password,
        new_password: password
    }).strict().parse(req.body);

    if (input.current_password === input.new_password) {
        return fail(res, 400);
    }

    const { data, error } =
        await client().auth.getUser(accessToken);

    if (error || !data.user?.email_confirmed_at) {
        return fail(res, 401);
    }

    const db = client();

    const login = await db.auth.signInWithPassword({
        email: data.user.email,
        password: input.current_password
    });

    if (login.error || !login.data.session) {
        return fail(res, 401);
    }

    const result = await db.auth.updateUser({
        password: input.new_password
    });

    await db.auth.signOut({ scope: 'local' });

    if (result.error) {
        return fail(res, 400);
    }

    return res.json({
        message: 'Password changed successfully'
    });
});


// Complete a password reset using a one-time Supabase recovery token hash.
// A normal login access token cannot be substituted for this credential.
router.post('/reset-password', async (req, res) => {
    res.set('Cache-Control', 'no-store');

    const input = z.object({
        token_hash: z.string().min(1).max(512),
        new_password: password
    }).strict().parse(req.body);

    const db = client();
    const { data, error } = await db.auth.verifyOtp({
        token_hash: input.token_hash,
        type: 'recovery'
    });

    if (error || !data.session || !data.user?.email_confirmed_at) {
        return fail(res, 401);
    }

    // verifyOtp signs this isolated, per-request client in as the recovered user.
    const updated = await db.auth.updateUser({
        password: input.new_password
    });

    if (updated.error) {
        await db.auth.signOut({ scope: 'local' });
        return fail(res, 400);
    }

    const signOut = await db.auth.signOut({ scope: 'global' });

    return res.json({
        message: 'Password reset successfully',
        sessions_revoked: !signOut.error
    });
});

export default router;
