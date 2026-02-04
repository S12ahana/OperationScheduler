// js/user.js
import { auth, db } from "./firebase.js";
import {
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

auth.onAuthStateChanged(async (user) => {
  if (user) {
    const q = query(
      collection(db, "schedules"),
      where("assignedUser", "==", user.email)
    );

    const snapshot = await getDocs(q);
    const list = document.getElementById("mySchedules");

    snapshot.forEach(doc => {
      const data = doc.data();
      list.innerHTML += `<li>${data.date} ${data.time}</li>`;
    });
  }
});