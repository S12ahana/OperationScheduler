import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Store schedules shown to the user
let currentSchedules = [];

/* ======================
   VIEW / SEARCH SCHEDULES
====================== */
export async function viewSchedules() {
  const doctorInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const dateInput = document.getElementById("doctorDate").value;
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "<option value=''>-- Select Schedule --</option>";
  currentSchedules = [];

  try {
    const schedulesRef = collection(db, "operations");
    const snapshot = await getDocs(schedulesRef);

    const filteredDocs = snapshot.docs.filter(docSnap => {
      const data = docSnap.data();
      let match = true;

      if (doctorInput) {
        match = match && data.doctor?.toLowerCase().includes(doctorInput);
      }

      if (dateInput) {
        match = match && data.date === dateInput;
      }

      return match;
    });

    if (filteredDocs.length === 0) {
      scheduleDiv.innerHTML = "<p>No schedules found.</p>";
      return;
    }

    let html = "<ul>";

    filteredDocs.forEach(docSnap => {
      const data = docSnap.data();
      currentSchedules.push({ id: docSnap.id, ...data });

      html += `
        <li>
          <strong>Doctor:</strong> ${data.doctor}<br>
          <strong>Date:</strong> ${data.date}<br>
          <strong>Time:</strong> ${data.time}<br>
          <strong>OT:</strong> ${data.otNumber}<br>
          <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
        </li><hr>
      `;

      const option = document.createElement("option");
      option.value = docSnap.id;
      option.text = `${data.date} | ${data.time} | OT-${data.otNumber}`;
      selectSchedule.appendChild(option);
    });

    html += "</ul>";
    scheduleDiv.innerHTML = html;

  } catch (error) {
    console.error("Error loading schedules:", error);
    scheduleDiv.innerHTML = "<p>Error loading schedules.</p>";
  }
}

/* ======================
      BOOK APPOINTMENT
====================== */
export async function bookAppointment() {
  const user = auth.currentUser;
  const scheduleId = document.getElementById("selectSchedule").value;

  if (!user) {
    alert("Please login first!");
    return;
  }

  if (!scheduleId) {
    alert("Please select a schedule!");
    return;
  }

  try {
    const scheduleRef = doc(db, "operations", scheduleId);
    const scheduleSnap = await getDoc(scheduleRef);

    if (!scheduleSnap.exists()) {
      alert("Schedule not found!");
      return;
    }

    const data = scheduleSnap.data();

    // Prevent duplicate booking
    if (data.bookedUsers?.includes(user.uid)) {
      alert("You have already booked this slot.");
      return;
    }

    await updateDoc(scheduleRef, {
      bookedUsers: arrayUnion(user.uid)
    });

    alert(`✅ Appointment booked on ${data.date} at ${data.time}`);
    viewSchedules(); // refresh list

  } catch (error) {
    console.error("Booking error:", error);
    alert("Failed to book appointment.");
  }
}