import { auth, db } from "./firebase.js";
import { collection, getDocs, doc, updateDoc, arrayUnion, Timestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Global variable to store current schedules
let currentSchedules = [];

/* ======================
   VIEW / SEARCH SCHEDULES (for users)
====================== */
export async function viewSchedules() {
  const doctorNameInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const doctorDateInput = document.getElementById("doctorDate").value; // YYYY-MM-DD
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

      // Match doctor name
      if (doctorNameInput) {
        match = match && data.doctorName?.toLowerCase().includes(doctorNameInput);
      }

      // Match date
      if (doctorDateInput && data.date) {
        let scheduleDate = data.date;

        // If date is a Firestore Timestamp, convert to YYYY-MM-DD
        if (scheduleDate instanceof Timestamp) {
          const d = scheduleDate.toDate();
          scheduleDate = d.toISOString().split("T")[0]; // "YYYY-MM-DD"
        } else {
          // If stored as string like "25-Jan-2026", parse it into YYYY-MM-DD
          const parsed = new Date(scheduleDate);
          if (!isNaN(parsed)) {
            scheduleDate = parsed.toISOString().split("T")[0];
          }
        }

        match = match && scheduleDate === doctorDateInput;
      }

      return match;
    });

    if (filteredDocs.length === 0) {
      scheduleDiv.innerHTML = "<p>No schedules found for this doctor on the selected date.</p>";
      return;
    }

    currentSchedules = [];
    let html = "<ul>";
    filteredDocs.forEach(docSnap => {
      const data = docSnap.data();
      const scheduleId = docSnap.id;

      html += `<li>
        <strong>Operation:</strong> ${data.title} <br>
        <strong>Doctor:</strong> ${data.doctorName || "N/A"} <br>
        <strong>Date:</strong> ${data.date instanceof Timestamp ? data.date.toDate().toLocaleDateString() : data.date} <br>
        <strong>Time:</strong> ${data.time} <br>
        <strong>Location:</strong> ${data.location} <br>
        <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
      </li><hr>`;

      currentSchedules.push({ id: scheduleId, ...data });
    });
    html += "</ul>";
    scheduleDiv.innerHTML = html;

    // Populate select dropdown for booking
    currentSchedules.forEach(schedule => {
      const option = document.createElement("option");
      option.value = schedule.id;
      option.text = `${schedule.title} | ${schedule.date instanceof Timestamp ? schedule.date.toDate().toLocaleDateString() : schedule.date} ${schedule.time}`;
      selectSchedule.add(option);
    });

  } catch (error) {
    console.error("Error fetching schedules:", error);
    scheduleDiv.innerHTML = "<p>Error loading schedules. Check console for details.</p>";
  }
}

/* ======================
   BOOK APPOINTMENT
====================== */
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
    const scheduleRef = doc(db, "operations", scheduleId);

    await updateDoc(scheduleRef, {
      bookedUsers: arrayUnion(user.uid)
    });

    alert("Appointment booked successfully!");
    viewSchedules(); // Refresh schedules

  } catch (error) {
    console.error("Error booking appointment:", error);
    alert("Failed to book appointment. Try again.");
  }
}