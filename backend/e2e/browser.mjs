import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { app } from '../src/server.js';

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const user = { id: '10000000-0000-4000-8000-000000000001', email: 'leader@example.test' };
const teamId = '20000000-0000-4000-8000-000000000001';
const registrationId = '30000000-0000-4000-8000-000000000001';
const failures = [];
let signedIn = false;
let team;
let browser;

try {
    browser = await chromium.launch({
        ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE && { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }),
    });
    const page = await browser.newPage();
    page.setDefaultTimeout(8_000);
    page.on('pageerror', error => failures.push(error.message));
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) {
            if (route.request().method() !== 'GET' || route.request().resourceType() === 'xhr' ||
                route.request().resourceType() === 'fetch') failures.push('Unexpected external request to ' + url.origin);
            return route.abort();
        }
        if (!url.pathname.startsWith('/api/')) return route.continue();
        const body = route.request().postDataJSON();
        const method = route.request().method();
        const respond = (status, json) => route.fulfill({ status, ...(json !== undefined && { json }) });
        const path = url.pathname.slice(4);
        switch (path) {
            case '/auth/register':
                assert.equal(body.email, user.email);
                return respond(202, { message: 'Check your email for verification' });
            case '/auth/verify':
                assert.equal(body.token_hash, 'email-fixture');
                return respond(204);
            case '/auth/login':
                assert.equal(body.email, user.email);
                signedIn = true;
                return respond(200, { signedIn });
            case '/auth/logout':
                signedIn = false;
                return respond(204);
            case '/auth/refresh':
                return respond(signedIn ? 200 : 401, { signedIn });
            case '/auth/forgot-password':
                assert.equal(body.email, user.email);
                return respond(202, { message: 'Check your email' });
            case '/auth/reset-password':
                assert.equal(body.token_hash, 'recovery-fixture');
                return respond(200, { message: 'Password reset successfully', sessions_revoked: true });
            case '/auth/change-password':
                assert.equal(body.new_password, 'new-test-password');
                return respond(200, { message: 'Password changed successfully' });
            case '/users/me':
                return respond(signedIn ? 200 : 401, signedIn ? user : {});
            case '/teams/me':
                return respond(signedIn ? 200 : 401, team ? [team] : []);
            case '/registrations':
                assert.equal(method, 'POST');
                assert.equal(body.leaderEmail, user.email);
                assert.equal(body.memberThree, 'Member 3');
                if (team) return respond(409, { error: 'This leader or team name is already registered.' });
                team = {
                    id: teamId, name: body.teamName, college: '', city: '',
                    team_members: [body.leaderName, body.memberTwo, body.memberThree].map((name, index) => ({
                        id: '40000000-0000-4000-8000-00000000000' + (index + 1), position: index + 1, name,
                    })),
                    registrations: [{ id: registrationId, status: 'pending' }], submissions: null,
                };
                return respond(201, registrationId);
            case '/teams/' + teamId:
                assert.equal(method, 'PATCH');
                assert.equal(body.city, 'Example City');
                team.city = body.city;
                return respond(204);
            case '/admin/dashboard':
                return respond(200, { total: 1, limit: 25, registrations: [{
                    id: registrationId, status: team.registrations[0].status, teams: { name: team.name }
                }] });
            case '/admin/registrations/' + registrationId:
                assert.equal(method, 'PATCH');
                team.registrations[0].status = body.status;
                return respond(200, { status: body.status });
            case '/submissions':
                assert.equal(body.team_id, teamId);
                team.submissions = { title: body.title, project_url: body.project_url };
                return respond(201, team.submissions);
            default:
                failures.push('Unexpected API request ' + path);
                return respond(404);
        }
    });

    await page.goto(origin + '/signup');
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password (at least 12 characters)').fill('test-leader-password');
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByText('Check your email for verification').waitFor();

    await page.goto(origin + '/verify-email#token_hash=email-fixture');
    await page.getByRole('button', { name: 'Verify email' }).click();
    await page.getByText('Email verified. You can now log in.').waitFor();
    assert.ok(!page.url().includes('email-fixture'));

    await page.goto(origin + '/login');
    await page.locator('#email').fill(user.email);
    await page.locator('#password').fill('test-leader-password');
    await page.locator('form').filter({ has: page.locator('#password') }).locator('button[type=submit]').click();
    await page.waitForURL('**/dashboard');

    await page.goto(origin + '/register');
    for (const [name, value] of [
        ['Team name', 'Browser Test Team'], ['Team leader name', 'Lead'], ['Team leader email', user.email],
        ['Member 2 name', 'Member 2'], ['Member 3 name', 'Member 3']
    ]) await page.getByLabel(name, { exact: true }).fill(value);
    await page.getByRole('button', { name: 'Review Registration' }).click();
    await page.getByRole('button', { name: 'Submit registration' }).click();
    await page.getByText('Registration submitted. Your team is pending review.').waitFor();

    await page.getByRole('link', { name: 'View team dashboard' }).click();
    await page.getByText('Submission opens once your registration is approved.').waitFor();
    await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
    await page.locator('input[name=city]').fill('Example City');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await page.getByText('Details saved.').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: 'OK', exact: true }).click();
    await page.getByRole('button', { name: 'Change Password', exact: true }).click();
    await page.locator('input[name=oldPassword]').fill('test-leader-password');
    await page.locator('input[name=newPassword]').fill('new-test-password');
    await page.locator('input[name=confirmNewPassword]').fill('new-test-password');
    await page.getByRole('button', { name: 'Change Password', exact: true }).last().click();
    await page.getByText('Password changed successfully').waitFor();

    await page.goto(origin + '/admin');
    await page.getByRole('button', { name: 'Approve' }).click();
    await page.getByText('Registration approved.').waitFor();

    await page.goto(origin + '/dashboard');
    await page.getByLabel('Project title').fill('Fixture project');
    await page.getByLabel('HTTPS project URL').fill('https://example.test/project');
    await page.getByRole('button', { name: 'Submit project' }).click();
    await page.getByText('Submitted: Fixture project').waitFor();

    await page.getByRole('button', { name: 'Logout' }).click();
    await page.waitForURL('**/login');
    await page.goto(origin + '/dashboard');
    await page.waitForURL('**/login');

    await page.goto(origin + '/forgot-password');
    await page.locator('#reset-email').fill(user.email);
    await page.getByRole('button', { name: 'Send Recovery Link' }).click();
    await page.getByText(/Recovery instructions/).waitFor();
    await page.goto(origin + '/reset-password#token_hash=recovery-fixture');
    await page.locator('#newPassword').fill('recovered-password');
    await page.locator('#confirmPassword').fill('recovered-password');
    await page.locator('form').filter({ has: page.locator('#newPassword') }).locator('button[type=submit]').click();
    await page.getByText('Password reset successfully', { exact: true }).waitFor();
    assert.ok(!page.url().includes('recovery-fixture'));
    assert.deepEqual(failures, []);
    console.log('Browser workflow passed: signup, verification, login, registration, team update, change password, approval, submission, logout and recovery.');
} finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
}
