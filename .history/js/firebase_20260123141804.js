import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC0WoO7pOkVLYoItM4mtZrQss92NdX4JfA",
  authDomain: "operationscheduler-3b610.firebaseapp.com",
  projectId: "operationscheduler-3b610",
  storageBucket: "operationscheduler-3b610.firebasestorage.app",
  messagingSenderId: "634735240413",
  appId: "1:634735240413:web:74024dc12ebe4e98a86734",
  measurementId: "G-7JSJGTWCWQ"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
