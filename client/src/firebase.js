import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// IMPORTANT: Replace this with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBC6Vb9Br2ii0tWOaDlznZJEtnphEhsDgQ",
  authDomain: "kumbhar-samaj-ec79e.firebaseapp.com",
  projectId: "kumbhar-samaj-ec79e",
  storageBucket: "kumbhar-samaj-ec79e.firebasestorage.app",
  messagingSenderId: "434058272693",
  appId: "1:434058272693:web:042f278ca70928456043fc",
  measurementId: "G-Y7QV7BQ3EZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

