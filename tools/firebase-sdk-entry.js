export { initializeApp } from "firebase/app";
export {
  browserLocalPersistence, initializeAuth, connectAuthEmulator,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut,
  sendPasswordResetEmail, verifyPasswordResetCode, confirmPasswordReset,
} from "firebase/auth";
export {
  getFirestore, connectFirestoreEmulator, doc, getDoc, runTransaction,
} from "firebase/firestore/lite";
