import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAPPyuBqIsuLGYFL9i4fNOhr3xnjbomk7s",
  authDomain: "alkhalat-juice-menu.firebaseapp.com",
  projectId: "alkhalat-juice-menu",
  storageBucket: "alkhalat-juice-menu.firebasestorage.app",
  messagingSenderId: "319999148972",
  appId: "1:319999148972:web:8b63db9cac5921e41b7009"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);