export { initializeApp } from "firebase/app";
export {
  browserLocalPersistence, browserPopupRedirectResolver, initializeAuth, connectAuthEmulator,
  GithubAuthProvider, signInWithPopup,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut,
  sendPasswordResetEmail, verifyPasswordResetCode, confirmPasswordReset,
} from "firebase/auth";
export {
  getFirestore, connectFirestoreEmulator, doc, getDoc, runTransaction,
} from "firebase/firestore/lite";
