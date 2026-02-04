import { auth, db } from "./firebase.js";
import { collection, getDocs, query, where, doc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Global variable to store current search results
let currentSchedules = [];

/* ======================
   VIEW / SEARCH DOCTOR SCHEDULES
====================== */
export async function searchDoctor() {
  const doctorNameInput = document.getElementById("doctorName").value.trim();
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "";

  try {
    const schedulesRef = collection(db, "operations");
    let querySnapshot;

    if (doctorNameInput) {
      // Search by doctor name (exact match)
      const q = query(schedulesRef, where("doctorName", "==", doctorNameInput));
      querySnapshot = await getDocs(q);
    } else {
      // No input → fetch all schedules
      querySnapshot = await getDocs(schedulesRef);
    }

    if (querySnapshot.empty) {
      scheduleDiv.innerHTML = "<p>No schedules found.</p>";
      return;
    }

    currentSchedules = [];
    let html = "<ul>";
    querySnapshot.forEach(docSnap => {
      const data = docSnap.data();
      const scheduleId = docSnap.id;

      html += `<li>
        <strong>Operation:</strong> ${data.title} <br>
        <strong>Doctor:</strong> ${data.doctorName || "N/A"} <br>
        <strong>Date:</strong> ${data.date} <br>
        <strong>Time:</strong> ${data.time} <br>
        <strong>Location:</strong> ${data.location} <br>
        <strong>Booked Users:</strong> ${data.bookedUsers?.length || 0}
      </li><hr>`;

      currentSchedules.push({ id: scheduleId, ...data });
    });
    html += "</ul>";
    scheduleDiv.innerHTML = html;

    // Populate select dropdown
    currentSchedules.forEach(schedule => {
      const option = document.createElement("option");
      option.value = schedule.id;
      option.text = `${schedule.title} | ${schedule.date} ${schedule.time}`;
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