let servicesPromise;

function serviceError(code) {
  return Object.assign(new Error(code), { code });
}

async function initializeServices() {
  const response = await fetch("/firebase-config.json", { cache: "no-store" });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw serviceError("site/firebase-not-configured");
  }

  const { apiKey, authDomain, projectId, appId, useEmulators } = await response.json();
  if (![apiKey, authDomain, projectId, appId].every(value => typeof value === "string" && value)) {
    throw serviceError("site/firebase-not-configured");
  }
  if (useEmulators && (location.hostname !== "127.0.0.1" && location.hostname !== "localhost"
      || !projectId.startsWith("demo-"))) {
    throw serviceError("site/firebase-not-configured");
  }

  const sdk = await import("./firebase-sdk.js");
  const app = sdk.initializeApp({ apiKey, authDomain, projectId, appId });
  const auth = sdk.initializeAuth(app, { persistence: sdk.browserLocalPersistence });
  const db = sdk.getFirestore(app);
  if (useEmulators) {
    sdk.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    sdk.connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return { sdk, auth, db };
}

function services() {
  servicesPromise ??= initializeServices().catch(error => {
    servicesPromise = undefined;
    throw error;
  });
  return servicesPromise;
}

export async function signInLeader(email, password) {
  const { sdk, auth } = await services();
  await sdk.signInWithEmailAndPassword(auth, email, password);
}

export async function createLeaderAccount(email, password) {
  const { sdk, auth } = await services();
  await sdk.createUserWithEmailAndPassword(auth, email, password);
}

export async function signInWithGitHub() {
  const { sdk, auth } = await services();
  const provider = new sdk.GithubAuthProvider();
  provider.addScope("user:email");
  await sdk.signInWithPopup(auth, provider, sdk.browserPopupRedirectResolver);
}

export async function signInWithGoogle() {
  const { sdk, auth } = await services();
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await sdk.signInWithPopup(auth, provider, sdk.browserPopupRedirectResolver);
}

export async function registerLeader(team) {
  const { sdk, auth, db } = await services();
  await auth.authStateReady();
  const leader = auth.currentUser;
  if (!leader) throw serviceError("site/leader-sign-in-required");
  if (!leader.email) throw serviceError("site/leader-email-missing");
  const teamRef = sdk.doc(db, "teams", leader.uid);
  await sdk.runTransaction(db, async transaction => {
    const existing = await transaction.get(teamRef);
    if (existing.exists()) throw serviceError("site/team-already-registered");
    transaction.set(teamRef, { ...team, leaderEmail: leader.email });
  });
}

export async function watchLeader(callback, onError) {
  const { sdk, auth } = await services();
  return sdk.onAuthStateChanged(auth, callback, onError);
}

export async function readTeam(uid) {
  const { sdk, db } = await services();
  const snapshot = await sdk.getDoc(sdk.doc(db, "teams", uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function watchAdminSession(callback, onError) {
  const { sdk, auth } = await services();
  return sdk.onIdTokenChanged(auth, callback, onError);
}

export async function readRegisteredTeams(after) {
  const { sdk, db } = await services();
  const pageSize = 50;
  const pagination = after ? [sdk.startAfter(after)] : [];
  const teams = sdk.query(
    sdk.collection(db, "teams"),
    sdk.orderBy(sdk.documentId()),
    ...pagination,
    sdk.limit(pageSize + 1),
  );
  const snapshot = await sdk.getDocs(teams);
  const page = snapshot.docs.slice(0, pageSize);
  return {
    teams: page.map(team => ({ ...team.data(), id: team.id })),
    next: snapshot.size > pageSize ? page.at(-1).id : null,
  };
}

export async function signOutLeader() {
  const { sdk, auth } = await services();
  await sdk.signOut(auth);
}

export async function requestLeaderReset(email) {
  const { sdk, auth } = await services();
  try {
    await sdk.sendPasswordResetEmail(auth, email);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
  }
}

export async function verifyLeaderReset(code) {
  const { sdk, auth } = await services();
  await sdk.verifyPasswordResetCode(auth, code);
}

export async function resetLeaderPassword(code, password) {
  const { sdk, auth } = await services();
  await sdk.confirmPasswordReset(auth, code, password);
}

const errorMessages = {
  "site/firebase-not-configured": "Firebase is not configured for this site yet.",
  "site/leader-sign-in-required": "Sign in before submitting your team details.",
  "site/leader-email-missing": "This account has no email available. Use an account with an email address.",
  "site/team-already-registered": "This leader already has a team. Open the dashboard to view it.",
  "auth/email-already-in-use": "An account already exists for this email. Sign in to continue.",
  "auth/account-exists-with-different-credential": "This email already has an account using a different sign-in method. Continue with that method.",
  "auth/popup-blocked": "Allow pop-ups for this site and try signing in again.",
  "auth/popup-closed-by-user": "The sign-in window was closed. Try again when ready.",
  "auth/unauthorized-domain": "This site’s domain is not authorized for Firebase sign-in.",
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/password-does-not-meet-requirements": "Choose a password that meets this site's password policy.",
  "auth/invalid-action-code": "This reset link is invalid or has already been used. Request a new one.",
  "auth/expired-action-code": "This reset link has expired. Request a new one.",
  "auth/operation-not-allowed": "This sign-in method is disabled in Firebase.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes before trying again.",
  "auth/network-request-failed": "Unable to reach Firebase. Check your connection and try again.",
  "permission-denied": "Firebase did not allow this team operation. Contact the event organizers.",
};

export function firebaseErrorMessage(error, fallback) {
  return errorMessages[error?.code] ?? fallback;
}
