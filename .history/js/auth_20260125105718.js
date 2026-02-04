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
export async function register(name, email, password) {

  if (!name || !email || !password) {
    alert("All fields are required");
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", cred.user.uid), {
      name: name,
      email: email,
      role: "user"   // default role
    });

    logAction("User Registered", email);
    alert("Registration successful. Please login.");
    window.location.href = "index.html";

  } catch (error) {
    alert(error.message);
  }
}

/* ======================
   USER LOGIN WITH ROLE CHECK
====================== */
export async function login(email, password, selectedRole) {

  if (!email || !password || !selectedRole) {
    alert("Please fill all fields including role");
    return;
  }

  try {
    // 🔐 Authenticate email & password
    const cred = await signInWithEmailAndPassword(auth, email, password);

    // 🔍 Fetch user data from Firestore
    const userRef = doc(db, "users", cred.user.uid);
    const userDoc = await getDoc(userRef);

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

    // ✅ Role matched → redirect
    logAction("User Logged In", email);

    if (dbRole === "admin") {
      window.location.href = "../public/admin.html";
    } else if (dbRole === "user") {
      window.location.href = "../public/user.html";
    } else {
      alert("Invalid role in database");
    }

  } catch (error) {
    alert(error.message);
  }
}