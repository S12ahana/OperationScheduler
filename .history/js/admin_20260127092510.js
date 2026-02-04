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

/* ======================
   LOAD ALL (SPLIT VIEW)
====================== */
export async function loadOperations() {
  const snapshot = await getDocs(collection(db, "operations"));

  const operations = [];
  const outPatients = [];

  snapshot.forEach(docSnap => {
    const data = { id: docSnap.id, ...docSnap.data() };

    // Separate based on booking type
    if (data.type === "OUT_PATIENT") {
      outPatients.push(data);
    } else {
      operations.push(data);
    }
  });

  return {
    operations,     // admin scheduled
    outPatients     // user booked
  };
}

/* ======================
   DELETE / COMPLETE
====================== */
export async function markCompleted(docId) {
  await deleteDoc(doc(db, "operations", docId));
  logAction("Operation Completed", "Admin");
}