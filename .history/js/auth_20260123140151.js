import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { setDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { logAction } from "./logger.js";

export function register(email, password, role) {
  createUserWithEmailAndPassword(auth, email, password)
    .then((cred) => {
      setDoc(doc(db, "users", cred.user.uid), {
        email,
        role
      });
      logAction("User Registered", email);
      alert("Registration Successful");
    });
}

export function login(email, password) {
  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      logAction("User Logged In", email);
      window.location.href = "admin.html";
    });
}
