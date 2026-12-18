# CodeCraft frontend

A local preview adapted from the public HackFusion frontend captured on December 14, 2026. CodeCraft is a virtual hackathon with registration and online submissions from December 15, 2026 through February 10, 2027. It contains the deployed JavaScript and CSS bundles, including lazy-loaded pages, original artwork, animations, and downloadable public resources.

Run from this directory with Python 3:

```sh
python3 serve.py
```

Open http://127.0.0.1:4173/. Use `python3 serve.py --port 4174` if you need another port.

The frontend includes team registration, Leader Login, a team dashboard, and password recovery. Register Now offers Google and GitHub sign-in through Firebase. Existing email/password users can use Leader Login. A signed-in leader can complete team registration, and an existing team opens in the dashboard. Firebase Authentication handles passwords and sessions. Firestore stores team details under the authenticated leader’s UID and the rules restrict each team record to that leader. Payments and project uploads are outside this frontend flow.

## Connect a Firebase project

1. Open a project you control in the Firebase Console. Add a Web app, enable **Email/Password** in Authentication, and create a Cloud Firestore database.
2. Copy `firebase-config.example.json` to `public/firebase-config.json` and fill in the Web app’s public Firebase config. On your web host, serve this file at `/firebase-config.json` as JSON. The config file is ignored in Git so it can be set independently in each environment.
3. Apply `firestore.rules` to the database before opening enrollment. For a new database, this repo’s rules can be deployed with `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`. In a database that serves other apps, integrate the `/teams/{leaderUid}` rule into the existing ruleset before deploying.
4. Enable **GitHub** under **Authentication > Sign-in method**. Create a GitHub OAuth App with Firebase’s callback URL (for the default auth domain, `https://YOUR_PROJECT.firebaseapp.com/__/auth/handler`). Enter the GitHub Client ID and secret only in the Firebase console. The client secret does not belong in the frontend config. If you use a custom `authDomain`, allow that exact HTTPS origin in the `frame-src` directive in `public/index.html`.
5. Add the deployed site hostname to **Authentication > Settings > Authorized domains**. Add `localhost` when using the local preview with your real Firebase project. Firebase’s hosted reset handler works by default. For an in-site handler, configure the Firebase password-reset action URL to use your site’s `/reset-password` route.

The Firebase SDK is bundled in the repo. To rebuild it, run `npm ci` and then `npm run build:firebase`.

## Admin dashboard

Open **Admin Dashboard** in the footer or visit `/admin`. An admin can sign in with an existing Firebase email/password or GitHub account and view registered teams. Firestore rules enforce the `admin` claim for the paginated team list. Team leaders can still read and register their own team.

In a trusted server environment connected to the same Firebase project, use the Firebase Admin SDK to grant the claim to a specific existing account by Firebase Auth UID. Preserve any other claims on the account.

```js
const auth = getAuth(); // firebase-admin/auth, with the target project already initialized
const account = await auth.getUser(adminUid);
await auth.setCustomUserClaims(adminUid, { ...account.customClaims, admin: true });
```

Apply the updated Firestore rules in that project and sign out and back in to refresh the admin account's token. Keep the GitHub client secret in the Firebase Console.

## Test with local Firebase emulators

Run `firebase emulators:start --only auth,firestore --project demo-hacfusion` using the Firebase CLI. Set `public/firebase-config.json` to these local test settings and open the preview on `localhost` or `127.0.0.1`.

```json
{
  "apiKey": "demo-hacfusion-key",
  "authDomain": "demo-hacfusion.firebaseapp.com",
  "projectId": "demo-hacfusion",
  "appId": "1:123456789:web:demo",
  "useEmulators": true
}
```

Use test email addresses and passwords with the emulators. The Auth emulator prints password reset links in its own output.

The deployed bundles were inventoried with REA 7.0.0 (evidence `ev_114a0336d93d2d3138cfa49c0c91bd3301be28f44f98587503ccd7986025fc63`). The event branding, schedule, prize breakdown, registration flow, and contact information were updated after the capture.

The original CodeCraft Voxel display font is checked in. To regenerate it, install the Python FontTools package and run `python3 tools/build-wordmark-font.py`.
