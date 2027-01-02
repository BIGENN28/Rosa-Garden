import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAIinPhuCG13PuFoN-iBgAMiOgNWY16XXU",
  authDomain: "rosa-garden-8653f.firebaseapp.com",
  projectId: "rosa-garden-8653f",
  storageBucket: "rosa-garden-8653f.firebasestorage.app",
  messagingSenderId: "61801999595",
  appId: "1:61801999595:web:55f265a282d9672cebe2ae",
  measurementId: "G-P0N1JZPRKC"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export { doc, getDoc, setDoc };