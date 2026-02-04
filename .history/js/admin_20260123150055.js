import { db } from "./firebase.js";
import { collection, addDoc, getDocs } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { logAction } from "./logger.js";

export async function addOperation(data) {
  await addDoc(collection(db, "operations"), data);
  logAction("Operation Scheduled", "Admin");
  alert("Operation Scheduled Successfully");
}

export async function loadOperations() {
  const snapshot = await getDocs(collection(db, "operations"));
  let operations = [];
  snapshot.forEach(doc => operations.push(doc.data()));
  return operations;
}
import { db } from "./firebase.js"; // your firebase connection
import { doc, setDoc } from "firebase/firestore";

export const updateOperation = async (index, data) => {
  const docRef = doc(db, "operations", "allOperations"); // your document
  const snapshot = await setDoc(docRef, { [`op${index}`]: data }, { merge: true });
};

