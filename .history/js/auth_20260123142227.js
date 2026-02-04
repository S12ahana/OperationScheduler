import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { logAction } from "./logger.js";

export function login(email, password, role) {
  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      logAction("User Logged In", email);

      if (role === "admin") {
        window.location.href = "../public/admin.html";
      } else {
        window.location.href = "../public/user.html";
      }
    })
    .catch(err => {
      alert(err.message);
    });
}
