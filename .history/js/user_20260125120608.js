import { auth, db } from "./firebase.js";
import { collection, getDocs, doc, updateDoc, arrayUnion, Timestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Store current schedules
let currentSchedules = [];

/* ======================
   VIEW / SEARCH SCHEDULES
====================== */
export async function viewSchedules() {
  const doctorInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const dateInput = document.getElementById("doctorDate").value; // "YYYY-MM-DD"
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "";

  try {
    const schedulesRef = collection(db, "operations");
    const allDocs = await getDocs(schedulesRef);

    const filteredDocs = allDocs.docs.filter(docSnap => {
      const data = docSnap.data();
      let match = true;

      // Match doctor (case-insensitive)
      if (doctorInput) {
        match = match && data.doctor?.toLowerCase().includes(doctorInput);
      }

      // Match date
      if (dateInput && data.date) {
        match = match && data.date === dateInput; // exact match for string date
      }

      return match;
    });

    if (filteredDocs.length === 0) {
      scheduleDiv.innerHTML = "<p>No schedules found for this doctor on the selected date.</p>";
      return;
    }

    // Display schedules
    let html = "<ul>";
    filteredDocs.forEach(docSnap => {
      const data = docSnap.data();
      html += `<li>
        <strong>Anesthesiologist:</strong> ${data.anesthesiologist} <br>
        <strong>Doctor:</strong> ${data.doctor} <br>
        <strong>Date:</strong> ${data.date} <br>
        <strong>Time:</strong> ${data.time} <br>
        <strong>OT Number:</strong> ${data.otNumber} <br>
        <strong>Nurses:</strong> ${data.nurses} <br>
        <strong>Remarks:</strong> ${data.remarks || ""} <br>
        <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
      </li><hr>`;

      // Populate dropdown for booking
      const option = document.createElement("option");
      option.value = docSnap.id;
      option.text = `${data.doctor} | ${data.date} ${data.time}`;
      selectSchedule.add(option);
    });
    html += "</ul>";
    scheduleDiv.innerHTML = html;

  } catch (error) {
    console.error("Error fetching schedules:", error);
    scheduleDiv.innerHTML = "<p>Error loading schedules. Check console for details.</p>";
  }
}
import { auth, db } from "./firebase.js";
import { collection, getDocs, doc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentSchedules = [];

export async function viewSchedules() {
  const doctorInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const dateInput = document.getElementById("doctorDate").value;
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "";
  currentSchedules = [];

  const user = auth.currentUser;
  if (!user) {
    alert("Please login first to see available schedules!");
    return;
  }

  try {
    const schedulesRef = collection(db, "operations");
    const allDocs = await getDocs(schedulesRef);

    const filteredDocs = allDocs.docs.filter(docSnap => {
      const data = docSnap.data();
      let match = true;

      // Match doctor and date
      if (doctorInput) match = match && data.doctor?.toLowerCase().includes(doctorInput);
      if (dateInput) match = match && data.date === dateInput;

      // Only include schedules where user hasn't booked yet
      if (data.bookedUsers?.includes(user.uid)) {
        match = false;
      }

      return match;
    });

    if (filteredDocs.length === 0) {
      scheduleDiv.innerHTML = "<p>No available schedules found for this doctor on the selected date.</p>";
      return;
    }

    let html = "<ul>";
    filteredDocs.forEach(docSnap => {
      const data = docSnap.data();
      const scheduleId = docSnap.id;

      html += `<li>
        <strong>Anesthesiologist:</strong> ${data.anesthesiologist} <br>
        <strong>Doctor:</strong> ${data.doctor} <br>
        <strong>Date:</strong> ${data.date} <br>
        <strong>Time:</strong> ${data.time} <br>
        <strong>OT Number:</strong> ${data.otNumber} <br>
        <strong>Nurses:</strong> ${data.nurses} <br>
        <strong>Remarks:</strong> ${data.remarks || ""} <br>
        <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
      </li><hr>`;

      currentSchedules.push({ id: scheduleId, ...data });
    });
    html += "</ul>";
    scheduleDiv.innerHTML = html;

    // Populate dropdown only with available schedules
    currentSchedules.forEach(schedule => {
      if (!schedule.bookedUsers?.includes(user.uid)) {
        const option = document.createElement("option");
        option.value = schedule.id;
        option.text = `${schedule.doctor} | ${schedule.date} | ${schedule.time}`;
        selectSchedule.add(option);
      }
    });

  } catch (error) {
    console.error("Error fetching schedules:", error);
    scheduleDiv.innerHTML = "<p>Error loading schedules. Check console for details.</p>";
  }
}