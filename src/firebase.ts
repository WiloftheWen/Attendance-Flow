import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";

import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

console.log("Firebase initialized with project:", firebaseConfig.projectId);
console.log("Firestore Database ID:", firebaseConfig.firestoreDatabaseId);

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);

// Test connection with retry logic
async function testConnection(retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Testing Firestore connection (attempt ${i + 1})...`);
      await getDocFromServer(doc(db, "test", "connection"));
      console.log("Firestore connection successful!");
      return;
    } catch (error) {
      // If we get a permission error, it means we successfully reached the backend
      if (error instanceof Error && (error.message.includes("permission-denied") || error.message.includes("insufficient permissions"))) {
        console.log("Firestore connection successful (reached backend)!");
        return;
      }
      console.error(`Firestore connection test attempt ${i + 1} failed:`, error);
      if (i < retries - 1) {
        console.log(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        if (error instanceof Error && (error.message.includes("the client is offline") || error.message.includes("Could not reach Cloud Firestore backend"))) {
          console.error("Please check your Firebase configuration. The client is unable to reach the Firestore backend.");
        }
      }
    }
  }
}

// Wait a bit before testing to allow for initialization
setTimeout(() => testConnection(), 3000);
