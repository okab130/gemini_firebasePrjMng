import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDb27es5AjJv0T-ftZS4FdBPNnU8GH0bm0",
  authDomain: "geminifirebaseprjmng.firebaseapp.com",
  projectId: "geminifirebaseprjmng",
  storageBucket: "geminifirebaseprjmng.firebasestorage.app",
  messagingSenderId: "543236221904",
  appId: "1:543236221904:web:92321f100c68749012e7d5",
  measurementId: "G-PHGLE2M2DQ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
