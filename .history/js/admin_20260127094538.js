import { db } from "./firebase.js";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { logAction } from "./logger.js";

// Add a new operation
export async function addOperation(data) {
  data.type = "OPERATION"; // distinguish operations
  await addDoc(collection(db, "operations"), data);
  logAction("Operation Scheduled", "Admin");
  alert("Operation Scheduled Successfully");
}

// Load only scheduled operations (for admin)
export async function loadOperations() {
  const snapshot = await getDocs(collection(db, "operations"));
  let operations = [];

  snapshot.forEach(docSnap => {
    const data = { id: docSnap.id, ...docSnap.data() };
    if (data.type === "OPERATION") {
      operations.push(data);
    }
  });

  return operations;
}

// Load only user appointments (for User Appointments section)
export async function loadUserAppointments() {
  const snapshot = await getDocs(collection(db, "operations"));
  let outPatients = [];

  snapshot.forEach(docSnap => {
    const data = { id: docSnap.id, ...docSnap.data() };
    if (data.type === "OUT_PATIENT") {
      outPatients.push(data);
    }
  });

  return outPatients;
}

// Mark any document as completed (deletes it)
export const markCompleted = async (docId) => {
  await deleteDoc(doc(db, "operations", docId));
};