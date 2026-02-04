import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentSchedules = [];

/* ======================
   VIEW / SEARCH SCHEDULES
====================== */
export async function viewSchedules() {
  const doctorInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const dateInput = document.getElementById("doctorDate").value;
  const scheduleDiv = document.getElementById("schedule");
  const timeSelect = document.getElementById("selectTime");

  scheduleDiv.innerHTML = "";
  timeSelect.innerHTML = "<option value=''>-- Select Time --</option>";
  currentSchedules = [];

  const snapshot = await getDocs(collection(db, "operations"));

  const filtered = snapshot.docs.filter(docSnap => {
    const d = docSnap.data();
    return (
      (!doctorInput || d.doctor.toLowerCase().includes(doctorInput)) &&
      (!dateInput || d.date === dateInput)
    );
  });

  if (filtered.length === 0) {
    scheduleDiv.innerHTML = "<p>No schedules found.</p>";
    return;
  }

  let html = "<ul>";

  filtered.forEach(docSnap => {
    const d = docSnap.data();
    const bookedCount = d.bookedUsers ? d.bookedUsers.length : 0;

    currentSchedules.push({
      id: docSnap.id,
      ...d
    });

    // Show ALL schedules
    html += `
      <li>
        <strong>Doctor:</strong> ${d.doctor}<br>
        <strong>Date:</strong> ${d.date}<br>
        <strong>Time:</strong> ${d.time}<br>
        <strong>OT:</strong> ${d.otNumber}<br>
        <strong>Status:</strong>
        ${bookedCount > 0 ? "🟥 Booked Schedule" : "🟩 Available Timing"}
      </li><hr>
    `;

    // ONLY available timings go to booking dropdown
    if (bookedCount === 0) {
      const option = document.createElement("option");
      option.value = docSnap.id;
      option.textContent = d.time;
      timeSelect.appendChild(option);
    }
  });

  html += "</ul>";
  scheduleDiv.innerHTML = html;
}

/* ======================
   SLOT PREVIEW
====================== */
export function showSlotPreview() {
  const slotId = document.getElementById("selectTime").value;
  const preview = document.getElementById("slotPreview");

  const slot = currentSchedules.find(s => s.id === slotId);
  if (!slot) {
    preview.innerHTML = "";
    return;
  }

  preview.innerHTML = `
    <p>
      <strong>Doctor:</strong> ${slot.doctor}<br>
      <strong>Date:</strong> ${slot.date}<br>
      <strong>Time:</strong> ${slot.time}<br>
      <strong>OT:</strong> ${slot.otNumber}
    </p>
  `;
}

/* ======================
   BOOK APPOINTMENT
====================== */
export async function bookAppointment() {
  const user = auth.currentUser;
  if (!user) {
    alert("Please login first!");
    return;
  }

  const slotId = document.getElementById("selectTime").value;
  const patientName = document.getElementById("patientName").value.trim();
  const age = document.getElementById("patientAge").value;
  const gender = document.getElementById("patientGender").value.trim();
  const problem = document.getElementById("patientProblem").value.trim();

  if (!slotId || !patientName || !age || !gender || !problem) {
    alert("Please fill all details");
    return;
  }

  const slotRef = doc(db, "operations", slotId);
  const slotSnap = await getDoc(slotRef);
  const slot = slotSnap.data();

  // Extra safety: prevent double booking
  if (slot.bookedUsers && slot.bookedUsers.length > 0) {
    alert("❌ This timing is already booked");
    return;
  }

  const bookingData = {
    userId: user.uid,
    patientName,
    age,
    gender,
    problem,
    doctor: slot.doctor,
    date: slot.date,
    time: slot.time,
    bookedAt: new Date().toISOString()
  };

  await updateDoc(slotRef, {
    bookedUsers: arrayUnion(bookingData)
  });

  alert(`✅ Appointment booked at ${slot.time}`);
  viewSchedules();
}