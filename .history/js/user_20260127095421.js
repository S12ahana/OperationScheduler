import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  addDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

/* ======================
   HOSPITAL WORKING HOURS
====================== */
const ALL_TIME_SLOTS = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM"
];

let busySlots = [];

/* ======================
   VIEW SCHEDULES
====================== */
export async function viewSchedules() {
  const doctor = document.getElementById("doctorName").value.trim().toLowerCase();
  const date = document.getElementById("doctorDate").value;
  const scheduleDiv = document.getElementById("schedule");
  const timeSelect = document.getElementById("selectTime");

  scheduleDiv.innerHTML = "";
  timeSelect.innerHTML = "<option value=''>-- Select Free Time --</option>";
  busySlots = [];

  if (!doctor || !date) {
    scheduleDiv.innerHTML = "<p>Please select doctor and date</p>";
    return;
  }

  const snapshot = await getDocs(collection(db, "operations"));

  const filtered = snapshot.docs
    .map(d => d.data())
    .filter(d =>
      d.doctor.toLowerCase().includes(doctor) &&
      d.date === date
    );

  /* ======================
     NO BUSY SCHEDULES
  ====================== */
  if (filtered.length === 0) {
    scheduleDiv.innerHTML =
      "<p style='color:green;font-weight:bold;'>No busy schedules. Doctor is free all day.</p>";

    // ALL slots are free
    ALL_TIME_SLOTS.forEach(time => {
      const opt = document.createElement("option");
      opt.value = time;
      opt.textContent = time;
      timeSelect.appendChild(opt);
    });

    return; // 🔥 IMPORTANT
  }

  /* ======================
     SHOW BUSY TIMINGS
  ====================== */
  let html = "<h4>Busy Timings</h4><ul>";
  filtered.forEach(d => {
    busySlots.push(d.time);
    html += `<li>${d.time}</li>`;
  });
  html += "</ul>";
  scheduleDiv.innerHTML = html;

  /* ======================
     CALCULATE FREE SLOTS
  ====================== */
  const freeSlots = ALL_TIME_SLOTS.filter(
    slot => !busySlots.includes(slot)
  );

  freeSlots.forEach(time => {
    const opt = document.createElement("option");
    opt.value = time;
    opt.textContent = time;
    timeSelect.appendChild(opt);
  });
}

import { auth, db } from "./firebase.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function bookAppointment() {
  const user = auth.currentUser;
  if (!user) {
    alert("Please login first!");
    return;
  }

  const doctor = document.getElementById("doctorName").value.trim();
  const date = document.getElementById("doctorDate").value;
  const time = document.getElementById("selectTime").value;
  const patientName = document.getElementById("patientName").value.trim();
  const age = document.getElementById("patientAge").value;
  const gender = document.getElementById("patientGender").value.trim();
  const problem = document.getElementById("patientProblem").value.trim();

  if (!doctor || !date || !time || !patientName || !age || !gender || !problem) {
    alert("Please fill all details");
    return;
  }

  await addDoc(collection(db, "operations"), {
    type: "OUT_PATIENT", // mark as user appointment
    doctor,
    date,
    time,
    bookedBy: user.uid,
    patientName,
    age,
    gender,
    problem,
    bookedAt: new Date().toISOString()
  });

  alert(`✅ Appointment booked at ${time}`);
}