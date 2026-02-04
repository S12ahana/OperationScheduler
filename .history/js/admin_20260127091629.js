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
  await addDoc(collection(db, "operations"), {
    ...data,
    type: "OPERATION"
  });
  logAction("Operation Scheduled", "Admin");
  alert("Operation Scheduled Successfully");
}

/* ======================
   LOAD ALL DATA
====================== */
export async function loadAllOperations() {
  const snapshot = await getDocs(collection(db, "operations"));
  let operations = [];
  snapshot.forEach(docSnap =>
    operations.push({ id: docSnap.id, ...docSnap.data() })
  );
  return operations;
}

/* ======================
   DELETE
====================== */
export async function removeOperation(id) {
  await deleteDoc(doc(db, "operations", id));
}