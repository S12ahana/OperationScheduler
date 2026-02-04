import { db } from "./firebase.js";
import { collection, getDocs } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export async function viewSchedules() {
  const snapshot = await getDocs(collection(db, "operations"));
  snapshot.forEach(doc => {
    document.body.innerHTML += `<p>${doc.data().doctor} - OT ${doc.data().otNumber}</p>`;
  });
}
