import { auth, db } from "./firebase.js";

// 🔥 IMPORT BOTH AUTH FUNCTIONS
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 🔥 IMPORT FIRESTORE FUNCTIONS
import { doc, setDoc } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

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
        role: "user"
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
   USER LOGIN
====================== */
export function login(email, password, role) {

  if (!email || !password || !role) {
    alert("Please fill all fields");
    return;
  }

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      logAction("User Logged In", email);

      if (role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "user.html";
      }
    })
    .catch((error) => {
      alert(error.message);
    });
}
