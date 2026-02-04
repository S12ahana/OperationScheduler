import { auth, db } from "./firebase.js";
import { collection, getDocs, query, where, doc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Global variable to store current search results
let currentSchedules = [];

/* ======================
   SEARCH DOCTOR SCHEDULES
====================== */
export async function searchDoctor() {
  const doctorName = document.getElementById("doctorName").value.trim();
  const scheduleDiv = document.getElementById("schedule");
  const selectSchedule = document.getElementById("selectSchedule");

  scheduleDiv.innerHTML = "";
  selectSchedule.innerHTML = "";

  if (!doctorName) {
    alert("Please enter a doctor name");
    return;
  }

  try {
    const schedulesRef = collection(db, "operations");
    const q = query(schedulesRef, where("doctorName", "==", doctorName));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      scheduleDiv.innerHTML = "<p>No schedules found for this doctor.</p>";
      return;
    }

    currentSchedules = [];
    let html = "<ul>";
    querySnapshot.forEach(docSnap => {
      const data = docSnap.data();
      const scheduleId = docSnap.id;

      html += `<li>
        <strong>Operation:</strong> ${data.title} <br>
        <strong>Date:</strong> ${data.date} <br>
        <strong>Time:</strong> ${data.time} <br>
        <strong>Location:</strong> ${data.location}
      </li><hr>`;

      // Add to dropdown for booking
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
    console.error(error);
    scheduleDiv.innerHTML = "<p>Error loading schedules.</p>";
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

    // Add the current user to bookedUsers array
    await updateDoc(scheduleRef, {
      bookedUsers: arrayUnion(user.uid)
    });

    alert("Appointment booked successfully!");
  } catch (error) {
    console.error(error);
    alert("Failed to book appointment. Try again.");
  }
}