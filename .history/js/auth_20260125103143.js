import { auth, db } from "./firebase.js";

// 🔥 Firebase Auth
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 🔥 Firestore
import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { logAction } from "./logger.js";

/* ======================
   USER REGISTRATION
====================== */
export function register(name, email, password) {

  if (!name || !email || !password) {
    alert("All fields are required");
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((cred) => {
      return setDoc(doc(db, "users", cred.user.uid), {
        name: name,
        email: email,
        role: "user"   // default role
      });
    })
    .then(() => {
      logAction("User Registered", email);
      alert("Registration successful. Please login.");
      window.location.href = "index.html";
    })
    .catch((error) => {
      alert(error.message);
    });
}

/* ======================
   USER LOGIN (ROLE-BASED)
====================== */
export async function login(email, password) {

  if (!email || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    // 🔐 Authenticate user
    const cred = await signInWithEmailAndPassword(auth, email, password);

    logAction("User Logged In", email);

    // 🔍 Fetch role from Firestore
    const userDoc = await getDoc(doc(db, "users", cred.user.uid));

    if (!userDoc.exists()) {
      alert("User data not found");
      return;
    }

    const role = userDoc.data().role;

    // 🔁 Redirect based on role
    if (role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "user.html";
    }

  } catch (error) {
    alert(error.message);
  }
}