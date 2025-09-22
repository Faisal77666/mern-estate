// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "mern-estate-90181.firebaseapp.com",
  projectId: "mern-estate-90181",
  storageBucket: "mern-estate-90181.firebasestorage.app",
  messagingSenderId: "250633735728",
  appId: "1:250633735728:web:f5bd4af1f7743453a1e7f5"
};

// Initialize Firebase
 export const app = initializeApp(firebaseConfig);