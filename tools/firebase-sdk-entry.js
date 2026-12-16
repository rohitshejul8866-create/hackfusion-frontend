export { initializeApp } from "firebase/app";
export {
  browserLocalPersistence, browserPopupRedirectResolver, initializeAuth, connectAuthEmulator,
  GithubAuthProvider, GoogleAuthProvider, signInWithPopup,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, onIdTokenChanged, signOut,
  sendPasswordResetEmail, verifyPasswordResetCode, confirmPasswordReset,
} from "firebase/auth";
export {
  getFirestore, connectFirestoreEmulator, doc, getDoc, runTransaction,
  collection, documentId, getDocs, limit, orderBy, query, startAfter,
} from "firebase/firestore/lite";
