import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { app } from '../src/server.js';

let server;
let origin;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
    });
});

function post(path, body) {
    return fetch(`${origin}/api/auth/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
}

test('health endpoint reports that the server is running', async () => {
    const response = await fetch(`${origin}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
});

for (const path of ['register', 'login']) {
    test(`${path} rejects short passwords`, async () => {
        const response = await post(path, { email: 'test@example.com', password: 'too-short' });
        assert.equal(response.status, 400);
        const body = await response.json();
        assert.deepEqual(body.issues.map(issue => issue.path), [['password']]);
    });
}

test('forgot-password rejects an invalid email', async () => {
    const response = await post('forgot-password', { email: 'invalid-email' });
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.deepEqual(body.issues.map(issue => issue.path), [['email']]);
});

test('reset-password requires a recovery token hash and disables caching', async () => {
    const response = await post('reset-password', { new_password: 'valid-length-password' });
    assert.equal(response.status, 400);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await response.json();
    assert.deepEqual(body.issues.map(issue => issue.path), [['token_hash']]);
});

test('change-password requires a bearer token', async () => {
    const response = await post('change-password', {
        current_password: 'current-password',
        new_password: 'new-test-password'
    });
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: 'Request failed' });
});

test('CORS preflight allows the configured frontend origin', async () => {
    const response = await fetch(`${origin}/api/health`, {
        method: 'OPTIONS',
        headers: { Origin: 'http://127.0.0.1:4173', 'Access-Control-Request-Method': 'GET' }
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:4173');
});

test('oversized inputs are rejected before auth handlers run', async () => {
    const response = await post('login', { email: 'test@example.com', password: 'x'.repeat(33_000) });
    assert.equal(response.status, 413);
});

test('auth requests are rate limited', async () => {
    let response;
    for (let attempt = 0; attempt <= 10; attempt++) {
        response = await post('login', { email: 'invalid', password: 'too-short' });
        await response.text();
        if (response.status === 429) break;
    }
    assert.equal(response.status, 429);
});
