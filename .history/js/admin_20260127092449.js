import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { logAction } from "./logger.js";

/* ======================
   ADD OPERATION (ADMIN)
====================== */
export async function addOperation(data) {
  // Ensure admin operations are marked clearly
  const operationData = {
    ...data,
    type: "OPERATION"
  };

  await addDoc(collection(db, "operations"), operationData);
  logAction("Operation Scheduled", "Admin");
  alert("Operation Scheduled Successfully");
}

import { loadOperations, markCompleted } from "../js/admin.js";

window.loadAll = async () => {
  const operationsDiv = document.getElementById("operations");
  const outpatientsDiv = document.getElementById("outpatients");

  operationsDiv.innerHTML = "";
  outpatientsDiv.innerHTML = "";

  const { operations, outPatients } = await loadOperations();

  // Admin Operations
  operations.forEach(op => {
    operationsDiv.innerHTML += `
      <div class="operation-card">
        <p><b>Date:</b> ${op.date}</p>
        <p><b>Time:</b> ${op.time}</p>
        <p><b>Doctor:</b> ${op.doctor}</p>
        <button onclick="markCompleted('${op.id}')">
          Mark Completed
        </button>
      </div>
    `;
  });

  // Out Patients (User bookings)
  outPatients.forEach(op => {
    outpatientsDiv.innerHTML += `
      <div class="outpatient-card">
        <p><b>Date:</b> ${op.date}</p>
        <p><b>Time:</b> ${op.time}</p>
        <p><b>Doctor:</b> ${op.doctor}</p>
        <small>Booked by User</small>
      </div>
    `;
  });
};