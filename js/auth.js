import { auth, db } from "./firebase.js";

// Firebase Auth
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Firestore
import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { logAction } from "./logger.js";

/* ======================
   USER REGISTRATION
====================== */
export async function register(name, email, password, role) {

  if (!name || !email || !password || !role) {
    alert("All fields are required");
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", cred.user.uid), {
      name,
      email,
      role   // 👈 role stored from dropdown
    });

    logAction("User Registered", email);
    alert("Registration successful. Please login.");
    window.location.href = "index.html";

  } catch (error) {
    alert(error.message);
  }
}

/* ======================
   USER LOGIN WITH ROLE VALIDATION
====================== */
export async function login(email, password, selectedRole) {

  if (!email || !password || !selectedRole) {
    alert("Please fill all fields");
    return;
  }

  try {
    // 🔐 Authenticate
    const cred = await signInWithEmailAndPassword(auth, email, password);

    // 🔍 Fetch Firestore role
    const userDoc = await getDoc(doc(db, "users", cred.user.uid));

    if (!userDoc.exists()) {
      alert("User data not found");
      return;
    }

    const dbRole = userDoc.data().role;

    console.log("Selected role:", selectedRole);
    console.log("DB role:", dbRole);

    // ❌ Role mismatch
    if (selectedRole !== dbRole) {
      alert("Role mismatch! Access denied.");
      return;
    }

    logAction("User Logged In", email);

    // ✅ Redirect
    if (dbRole === "admin") {
      window.location.href = "../public/admin.html";
    } else {
      window.location.href = "../public/user.html";
    }

  } catch (error) {
    alert(error.message);
  }
}