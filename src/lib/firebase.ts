import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBAQ8h4BGwtlNZgGVw6dpr3N1md0Ck1Qgk",
  authDomain: "memorysaver-82db9.firebaseapp.com",
  projectId: "memorysaver-82db9",
  storageBucket: "memorysaver-82db9.firebasestorage.app",
  messagingSenderId: "650431569517",
  appId: "1:650431569517:web:f484a248565d27e135a964",
  measurementId: "G-6B4TDB0JN0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

export default app;
