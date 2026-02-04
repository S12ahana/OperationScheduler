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
   VIEW BUSY SCHEDULES
====================== */
export async function viewSchedules() {
  const doctor = document.getElementById("doctorName").value.trim().toLowerCase();
  const date = document.getElementById("doctorDate").value;
  const scheduleDiv = document.getElementById("schedule");
  const timeSelect = document.getElementById("selectTime");

  scheduleDiv.innerHTML = "";
  timeSelect.innerHTML = "<option value=''>-- Select Time --</option>";

  let busySlots = [];

  const snapshot = await getDocs(collection(db, "operations"));

  const filtered = snapshot.docs
    .map(d => d.data())
    .filter(d =>
      d.doctor.toLowerCase().includes(doctor) &&
      d.date === date
    );

  // ✅ CASE 1: No schedules at all
  if (filtered.length === 0) {
    scheduleDiv.innerHTML = `
      <p style="color:green; font-weight:bold;">
        Doctor is available at any time
      </p>
    `;
    return;
  }

  // ✅ CASE 2: Busy schedules exist
  let html = "<h4>Busy Timings</h4><ul>";
  filtered.forEach(d => {
    busySlots.push(d.time);
    html += `<li>${d.time}</li>`;
  });
  html += "</ul>";
  scheduleDiv.innerHTML = html;

  // Optional: populate available times excluding busy slots
  const allSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM",
    "12:00 PM", "02:00 PM", "03:00 PM",
    "04:00 PM", "05:00 PM"
  ];

  allSlots.forEach(time => {
    if (!busySlots.includes(time)) {
      const option = document.createElement("option");
      option.value = time;
      option.textContent = time;
      timeSelect.appendChild(option);
    }
  });
}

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

/* ======================
   BOOK FREE SLOT
====================== */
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

  // Add this FREE slot as a BUSY schedule after booking
  await addDoc(collection(db, "operations"), {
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
  viewSchedules();
}