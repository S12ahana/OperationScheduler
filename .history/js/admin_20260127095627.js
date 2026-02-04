import { db } from "./firebase.js";
import { collection, addDoc, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Add admin operation
export async function addOperation(data) {
  data.type = "OPERATION"; // admin operation
  await addDoc(collection(db, "operations"), data);
  alert("Operation Scheduled Successfully");
}

// Load all operations and user appointments
export async function loadOperations() {
  const snapshot = await getDocs(collection(db, "operations"));
  let operations = [];
  let outPatients = [];

  snapshot.forEach(docSnap => {
    const data = { id: docSnap.id, ...docSnap.data() };

    // User appointments: has patientName or bookedBy but not type OPERATION
    if (data.type === "OUT_PATIENT" || (data.patientName && data.type !== "OPERATION")) {
      outPatients.push(data);
    } else {
      operations.push(data);
    }
  });

  return { operations, outPatients };
}

// Load only user appointments
export async function loadUserAppointments() {
  const snapshot = await getDocs(collection(db, "operations"));
  let outPatients = [];

  snapshot.forEach(docSnap => {
    const data = { id: docSnap.id, ...docSnap.data() };
    if (data.type === "OUT_PATIENT" || (data.patientName && data.type !== "OPERATION")) {
      outPatients.push(data);
    }
  });

  return outPatients;
}

// Mark admin operation as completed
export async function markCompleted(docId) {
  await deleteDoc(doc(db, "operations", docId));
  alert("Operation marked as completed");
}