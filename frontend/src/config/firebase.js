// Firebase Imports
import { initializeApp } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";

// Firebase Configuration
const firebaseConfig = {  
    apiKey: "AIzaSyC8VoS2r1rUT8f26_AaLMNM9k0S4pq9-7o",
     authDomain: "zara-fashion-brand.firebaseapp.com",
  projectId: "zara-fashion-brand",
  storageBucket: "zara-fashion-brand.firebasestorage.app",
  messagingSenderId: "787429153806",
  appId: "1:787429153806:web:87bbfb3cecd2817377305f",
  measurementId: "G-5RCGQ7GRT3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Google Authentication
export const googleProvider = new GoogleAuthProvider();

// Firestore Database
export const db = getFirestore(app);

// Export App
export default app;