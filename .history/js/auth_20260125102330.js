// js/auth.js
import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from
"https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

window.login = function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      if (role === "admin") {
        window.location.href = "../public/admin.html";
      } else {
        window.location.href = "../public/user.html";
      }
    })
    .catch(err => alert(err.message));
};