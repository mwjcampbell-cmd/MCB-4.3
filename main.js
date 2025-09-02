
// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBW5iWg5mCgbzjF9MBdR32VJi4uX2JHf0A",
  authDomain: "mcb-database-b9815.firebaseapp.com",
  projectId: "mcb-database-b9815",
  storageBucket: "mcb-database-b9815.firebasestorage.app",
  messagingSenderId: "541175340452",
  appId: "1:541175340452:web:156f7c14ef081bde633531",
  measurementId: "G-Y2DY5J84RL"
};
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

// Google Login using Redirect (more reliable for PWAs)
function login() {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithRedirect(provider);
}

function logout() {
  auth.signOut().then(() => console.log("Signed out"));
}

// Handle redirect result
auth.getRedirectResult().then(result => {
  if (result.user) {
    console.log("Signed in:", result.user.displayName);
  }
}).catch(err => console.error("Redirect error:", err));

// IndexedDB setup
let dbIndexed;
const request = indexedDB.open("MCB_DB", 1);
request.onupgradeneeded = event => {
  dbIndexed = event.target.result;
  dbIndexed.createObjectStore("jobs", { keyPath: "id", autoIncrement: true });
};
request.onsuccess = event => { dbIndexed = event.target.result; };

// Add job site
document.getElementById("jobSiteForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const name = document.getElementById("jobName").value;
  if (!name) return;

  // Save to IndexedDB
  const tx = dbIndexed.transaction("jobs", "readwrite");
  tx.objectStore("jobs").add({ name });
  tx.oncomplete = () => loadJobs();

  // Also push to Firestore
  db.collection("jobs").add({ name }).then(() => console.log("Saved to Firestore"));
  document.getElementById("jobName").value = "";
});

// Load jobs
function loadJobs() {
  const tx = dbIndexed.transaction("jobs", "readonly");
  const store = tx.objectStore("jobs");
  const req = store.getAll();
  req.onsuccess = () => {
    const jobsList = document.getElementById("jobsList");
    jobsList.innerHTML = "";
    req.result.forEach(job => {
      const li = document.createElement("li");
      li.textContent = job.name;
      jobsList.appendChild(li);
    });
  };
}
document.addEventListener("DOMContentLoaded", loadJobs);

// Dropdown menu toggle
document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("menu-content").classList.toggle("show");
});
