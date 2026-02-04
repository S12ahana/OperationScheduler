import { auth } from "./firebase.js";
import { signInWithEmailAndPassword }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { logAction } from "./logger.js";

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
    .catch((err) => {
      alert("Login failed: " + err.message);
    });
}
