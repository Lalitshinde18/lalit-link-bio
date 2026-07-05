import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDm-Nc3-eKcNbXEYmMzsv2O8Z_-MSZBOxo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "lalitbiohub.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "lalitbiohub",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "lalitbiohub.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "208901377197",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:208901377197:web:23728ff2bba9e1a35f8a24",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
