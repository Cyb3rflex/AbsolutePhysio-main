
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO(developer): Replace the following with your app's Firebase configuration
// See: https://firebase.google.com/docs/web/learn-more#config-object
const firebaseConfig = {
  apiKey: "AIzaSyDRc0zBrqdkECCTdKdF4rMc0zFw6yX2pR8",
  authDomain: "absolutephysio.firebaseapp.com",
  projectId: "absolutephysio",
  storageBucket: "absolutephysio.firebasestorage.app",
  messagingSenderId: "749457689813",
  appId: "1:749457689813:web:cd1cae922f22935a1be65c",
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
