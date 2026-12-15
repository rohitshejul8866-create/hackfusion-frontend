import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { app } from '../src/server.js';

const browserHeaders = { 'X-HackFusion-Client': 'browser', 'Content-Type': 'application/json' };
const user = {
    id: '10000000-0000-4000-8000-000000000001',
    email: 'leader@example.test',
    email_confirmed_at: '2026-12-01T00:00:00Z'
};
const access = 'fixture-access-token';
const refresh = 'fixture-refresh-token';
const requests = [];
let authServer;
let apiServer;
let origin;

before(async () => {
    authServer = createServer(async (request, response) => {
        let raw = '';
        for await (const chunk of request) raw += chunk;
        const call = {
            route: request.url,
            method: request.method,
            bearer: request.headers.authorization,
            body: raw ? JSON.parse(raw) : undefined
        };
        requests.push(call);
        response.setHeader('Content-Type', 'application/json');
        if (call.route.includes('/logout')) return response.writeHead(204).end();
        if (call.route.includes('/recover')) return response.end('{}');
        if (call.route.includes('/signup')) return response.end(JSON.stringify(user));
        if (call.route.includes('/user')) return response.end(JSON.stringify(user));
        if (call.route.includes('/verify') && !['verification-token', 'recovery-token'].includes(call.body.token_hash)) {
            return response.writeHead(400).end(JSON.stringify({ message: 'Invalid token' }));
        }
        if (call.route.includes('/token') && call.body.email === 'unverified@example.test') {
            return response.end(JSON.stringify({
                access_token: access, refresh_token: refresh, expires_in: 3600,
                user: { ...user, email_confirmed_at: null }
            }));
        }
        return response.end(JSON.stringify({
            access_token: access, refresh_token: refresh, expires_in: 3600, user
        }));
    }).listen(0, '127.0.0.1');
    await once(authServer, 'listening');
    process.env.SUPABASE_URL = 'http://127.0.0.1:' + authServer.address().port;
    process.env.SUPABASE_ANON_KEY = 'test-key';
    apiServer = app.listen(0, '127.0.0.1');
    await once(apiServer, 'listening');
    origin = 'http://127.0.0.1:' + apiServer.address().port;
    process.env.APP_ORIGIN = origin;
});
after(async () => {
    await Promise.all([authServer, apiServer].map(server => new Promise(resolve => server.close(resolve))));
});

const post = (route, body, headers = {}) => fetch(origin + '/api/auth/' + route, {
    method: 'POST', headers: { ...browserHeaders, ...headers }, body: JSON.stringify(body)
});
const cookies = response => response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
const lastCall = () => requests.at(-1);

test('browser signup and verification use the expected redirect and token type', async () => {
    const signup = await post('register', { email: user.email, password: 'long-test-password' });
    assert.equal(signup.status, 202);
    assert.equal(new URL(lastCall().route, origin).searchParams.get('redirect_to'), origin + '/verify-email');
    const verify = await post('verify', { token_hash: 'verification-token' });
    assert.equal(verify.status, 204);
    assert.equal(requests.find(call => call.route.includes('/verify')).body.type, 'email');
});

test('browser login, identity, refresh and logout keep credentials in HttpOnly cookies', async () => {
    const login = await post('login', { email: user.email, password: 'long-test-password' });
    assert.equal(login.status, 200);
    assert.deepEqual(await login.json(), { signedIn: true });
    assert.equal(login.headers.getSetCookie().length, 2);
    assert.ok(login.headers.getSetCookie().every(cookie => cookie.includes('HttpOnly') && cookie.includes('SameSite=Lax')));
    const cookie = cookies(login);
    const noHeader = await fetch(origin + '/api/users/me', { headers: { Cookie: cookie } });
    assert.equal(noHeader.status, 401);
    const identity = await fetch(origin + '/api/users/me', { headers: { ...browserHeaders, Cookie: cookie } });
    assert.deepEqual(await identity.json(), { id: user.id, email: user.email });
    const refreshed = await post('refresh', undefined, { Cookie: cookie });
    assert.equal(refreshed.status, 200);
    assert.equal(lastCall().body.refresh_token, refresh);
    const signedOut = await post('logout', undefined, { Cookie: cookies(refreshed) });
    assert.equal(signedOut.status, 204);
    assert.equal(lastCall().route, '/auth/v1/logout?scope=local');
    assert.equal(lastCall().bearer, 'Bearer ' + access);
    assert.ok(signedOut.headers.getSetCookie().every(cookie => cookie.includes('Expires=Thu, 01 Jan 1970')));
});

test('invalid origin and unverified accounts cannot establish a browser session', async () => {
    const count = requests.length;
    const crossOrigin = await post('login', { email: user.email, password: 'long-test-password' },
        { Origin: 'https://other.example.test' });
    assert.equal(crossOrigin.status, 403);
    assert.equal(requests.length, count);
    const unverified = await post('login', { email: 'unverified@example.test', password: 'long-test-password' });
    assert.equal(unverified.status, 401);
    assert.equal(unverified.headers.getSetCookie().length, 0);
});

test('password reset calls recovery OTP and revokes sessions after a password update', async () => {
    const forgot = await post('forgot-password', { email: user.email });
    assert.equal(forgot.status, 202);
    assert.equal(new URL(lastCall().route, origin).searchParams.get('redirect_to'), origin + '/reset-password');
    const invalid = await post('reset-password', { token_hash: 'invalid', new_password: 'new-test-password' });
    assert.equal(invalid.status, 401);
    const reset = await post('reset-password', { token_hash: 'recovery-token', new_password: 'new-test-password' });
    assert.equal(reset.status, 200);
    assert.equal((await reset.json()).sessions_revoked, true);
    assert.equal(requests.at(-3).body.token_hash, 'recovery-token');
    assert.equal(requests.at(-3).body.type, 'recovery');
    assert.equal(requests.at(-2).method, 'PUT');
    assert.equal(lastCall().route, '/auth/v1/logout?scope=global');
});
