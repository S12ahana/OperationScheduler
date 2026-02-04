// js/admin.js
import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const scheduleRef = collection(db, "schedules");

window.addSchedule = async function () {
  await addDoc(scheduleRef, {
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
    assignedUser: document.getElementById("assignedUser").value
  });
  loadSchedules();
};

async function loadSchedules() {
  const snapshot = await getDocs(scheduleRef);
  const list = document.getElementById("scheduleList");
  list.innerHTML = "";

  snapshot.forEach(doc => {
    const data = doc.data();
    list.innerHTML += `<li>${data.date} ${data.time} → ${data.assignedUser}</li>`;
  });
}

loadSchedules();