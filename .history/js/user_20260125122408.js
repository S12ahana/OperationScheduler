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
export async function bookAppointment() {
  const user = auth.currentUser;
  const selectSchedule = document.getElementById("selectSchedule");

  if (!user) {
    alert("Please login first!");
    return;
  }

  const scheduleId = selectSchedule.value;
  if (!scheduleId) {
    alert("Please select a schedule to book");
    return;
  }

  try {
    // Find the selected schedule
    const scheduleRef = doc(db, "operations", scheduleId);
    const scheduleSnap = await getDoc(scheduleRef);

    if (!scheduleSnap.exists()) {
      alert("Selected schedule not found");
      return;
    }

    const scheduleData = scheduleSnap.data();

    // Prevent double booking: check if user already booked
    if (scheduleData.bookedUsers?.includes(user.uid)) {
      alert("You already booked this slot!");
      return;
    }

    // Book this user
    await updateDoc(scheduleRef, {
      bookedUsers: arrayUnion(user.uid)
    });

    alert(`Appointment booked successfully at ${scheduleData.time}!`);
    viewSchedules(); // refresh schedule list

  } catch (error) {
    console.error("Error booking appointment:", error);
    alert("Failed to book appointment. Try again.");
  }
}