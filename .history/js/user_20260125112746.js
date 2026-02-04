import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Global variable to store current search results
let currentSchedules = [];

/* ======================
   SEARCH DOCTOR SCHEDULES
   - Case-insensitive
   - Partial match
   - Safe check for missing fields
====================== */
export async function searchDoctor() {
  const doctorNameInput = document.getElementById("doctorName").value.trim().toLowerCase();
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "";

  if (!doctorNameInput) {
    alert("Please enter a doctor name");
    return;
  }

  try {
    const schedulesRef = collection(db, "operations");
    const querySnapshot = await getDocs(schedulesRef);

    if (querySnapshot.empty) {
      scheduleDiv.innerHTML = "<p>No schedules available.</p>";
      return;
    }

    // Filter schedules by doctor name safely
    const filteredSchedules = querySnapshot.docs.filter(docSnap => {
      const doctorName = docSnap.data().doctorName;
      if (!doctorName) {
        console.warn("Missing doctorName field in document:", docSnap.id);
        return false; // skip documents without doctorName
      }
      return doctorName.toLowerCase().includes(doctorNameInput);
    });

    if (filteredSchedules.length === 0) {
      scheduleDiv.innerHTML = "<p>No schedules found for this doctor.</p>";
      return;
    }

    currentSchedules = [];
    let html = "<ul>";
    filteredSchedules.forEach(docSnap => {
      const data = docSnap.data();
      const scheduleId = docSnap.id;

      html += `<li>
        <strong>Operation:</strong> ${data.title || "N/A"} <br>
        <strong>Doctor:</strong> ${data.doctorName || "N/A"} <br>
        <strong>Date:</strong> ${data.date || "N/A"} <br>
        <strong>Time:</strong> ${data.time || "N/A"} <br>
        <strong>Location:</strong> ${data.location || "N/A"} <br>
        <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
      </li><hr>`;

      currentSchedules.push({ id: scheduleId, ...data });
    });
    html += "</ul>";
    scheduleDiv.innerHTML = html;

    // Populate dropdown for booking
    currentSchedules.forEach(schedule => {
      const option = document.createElement("option");
      option.value = schedule.id;
      option.text = `${schedule.title || "Untitled"} | ${schedule.date || "N/A"} ${schedule.time || ""}`;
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

    // Refresh schedules to show updated bookedUsers
    searchDoctor();

  } catch (error) {
    console.error("Error booking appointment:", error);
    alert("Failed to book appointment. Try again.");
  }
}