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

