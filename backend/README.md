# HackFusion backend and deployment

Express serves the existing frontend and the API from one origin. Node.js 22 and PostgreSQL 17 are used in CI.

## Local setup

1. From `backend`, run `npm ci` and copy `.env.example` to `.env`.
2. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` to a staging project's URL and publishable key. The variable's name also accepts the older anon key.
3. Start the app with `npm start` and open `APP_ORIGIN`. For the default local setup, use `http://127.0.0.1:5000`.
4. Run `npm run check`, `npm test`, and `npm run test:browser`. Install the test browser once with `npx playwright install chromium`. The browser suite uses fixture API responses. The HTTP suite exercises Express against a fixture Auth service.

The static `serve.py` preview still serves public pages, while the integrated account and team flows need the Express server. The original React source was not present in the inspected branch. The compiled entry bundle connects the existing screens to readable modules in `public/assets`.

## Database rollout

- **Fresh staging project.** Apply `database/schema.sql`, then `database/migrations/001_expand_schema.sql`, then `database/migrations/20261215074431_participant_and_admin_workflows.sql`.
- **Existing deployment.** The read-only audit found the expansion tables and columns already present in HackFusion. Its Supabase CLI migration history did not list 001. Reconcile migration history from actual schema evidence through your normal migration process, then apply only the new migration after backup and staging acceptance. The migration wraps changes in a transaction and leaves existing rows in place. Its new submission constraints enforce new writes without validating historical rows during rollout.
- Provision admin membership using a trusted database administrator and a verified account. Browser admin review is at `/admin`. The approval RPC locks each registration, records the status change and audit row in one transaction, and returns the existing result on identical retries. Decisions apply to pending registrations.
- CI applies the migration to PostgreSQL 17 with existing fixture rows and verifies permissions as anonymous, distinct leaders, an unverified user, and an administrator. The local database fixtures create test roles and users and are for disposable databases only.

## Auth configuration

Enable email confirmations and configure SMTP in the staging project. Set the Supabase Site URL to the application origin and allow the exact `/verify-email` and `/reset-password` redirect URLs. Use this link in the **Confirm signup** and **Reset password** templates, with the redirect supplied by the corresponding backend endpoint.

```html
<a href="{{ .RedirectTo }}#token_hash={{ .TokenHash }}">Continue to HackFusion</a>
```

The verification page requires clicking **Verify email** to avoid consuming the link during a mail scanner's GET. The recovery page verifies a recovery hash when the user submits a new password. Browser credentials are stored in HttpOnly cookies. Production cookies are Secure and host-only. Logout revokes the current refresh session. An already issued access token can remain valid until it expires.

## Production release and rollback

Build from the repository root with `docker build -t hackfusion .`. At runtime set `APP_ORIGIN` to the exact public HTTPS origin and inject the Supabase settings through the hosting platform. Set `PORT` as needed and configure `TRUST_PROXY_HOPS` only for the actual trusted proxy chain. Serve the frontend and `/api` from this same HTTPS origin. Use `/api/health` for liveness and verify a signed-in staging flow separately for database and Auth readiness.

Before rollout, restore a current backup into an isolated environment and confirm existing data, RLS and admin membership. Run a verified staging account through signup, email confirmation, login, refresh, password recovery, registration, team updates, approval and submission. Check delivered email links, proxy headers, logs, and mobile layout. Review Supabase's leaked-password protection setting and record any plan requirement. The hosted database audit confirmed signup was enabled and email confirmation was required. SMTP delivery, templates and redirect allowlisting still need staging verification.

Keep the prior image and its configuration available as the application rollback. The new migration keeps the existing registration RPC signature, so the prior application can use the migrated database. Leave recorded approvals and audit entries in place during an application rollback. For any database rollback, first restore a backup to a separate instance, verify the recovery point, and review how to preserve writes made after that backup before promoting it.

Payment and coupon rules, abstract and PPT requirements, profile photo storage, and any extra participant fields need organizer decisions. The existing contact page uses a mail link.
