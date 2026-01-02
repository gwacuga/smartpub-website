import { auth, database } from "./firebase.js";
import { ref, set, get, update, remove, onValue, push } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";
import { createUserWithEmailAndPassword, deleteUser } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

// Elements
const logoutBtn = document.getElementById("logoutBtn");
const userForm = document.getElementById("userForm");
const addUpdateBtn = document.getElementById("addUpdateBtn");
const userTableBody = document.getElementById("userTableBody");

let editingUID = null;

// Logout
logoutBtn.addEventListener("click", async () => {
  await auth.signOut();
  localStorage.clear();
  window.location.replace("index.html");
});

// Load users
function loadUsers() {
  const usersRef = ref(database, "users");
  onValue(usersRef, (snapshot) => {
    const users = snapshot.val() || {};
    userTableBody.innerHTML = "";
    Object.entries(users).forEach(([uid, data]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${data.name}</td>
        <td>${data.email}</td>
        <td>${data.role}</td>
        <td>${data.active ? "Active" : "Deactivated"}</td>
        <td>
          <button class="editBtn" data-uid="${uid}">Edit</button>
          <button class="deleteBtn" data-uid="${uid}">Delete</button>
          <button class="deactivateBtn" data-uid="${uid}">${data.active?"Deactivate":"Activate"}</button>
        </td>
      `;
      userTableBody.appendChild(tr);
    });
  });
}

// Add / Update user
userForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;

  if (!name || !email || !role) return;

  const usersRef = ref(database, "users");
  const snapshot = await get(usersRef);
  const users = snapshot.val() || {};

  // Check unique username
  const usernameExists = Object.values(users).some(u => u.name.toLowerCase() === name.toLowerCase() && u !== users[editingUID]);
  if (usernameExists) {
    alert("Username already exists!");
    return;
  }

  if (editingUID) {
    // Update existing user
    await update(ref(database, `users/${editingUID}`), { name, email, role });
    editingUID = null;
    addUpdateBtn.textContent = "Add User";
  } else {
    // Create new user in Firebase Auth
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      await set(ref(database, `users/${uid}`), { name, email, role, active:true });
    } catch (error) {
      alert(error.message);
      return;
    }
  }

  userForm.reset();
});

// Edit / Delete / Deactivate buttons
userTableBody.addEventListener("click", async (e) => {
  const uid = e.target.dataset.uid;
  if (!uid) return;

  if (e.target.classList.contains("editBtn")) {
    // Load data into form
    const snapshot = await get(ref(database, `users/${uid}`));
    const data = snapshot.val();
    document.getElementById("name").value = data.name;
    document.getElementById("email").value = data.email;
    document.getElementById("role").value = data.role;
    editingUID = uid;
    addUpdateBtn.textContent = "Update User";
  }

  if (e.target.classList.contains("deleteBtn")) {
    if (confirm("Are you sure you want to delete this user?")) {
      // Remove from database
      await remove(ref(database, `users/${uid}`));
      // Optional: delete from Firebase Auth (requires admin privileges)
      // await deleteUser(uid);
    }
  }

  if (e.target.classList.contains("deactivateBtn")) {
    const snapshot = await get(ref(database, `users/${uid}`));
    const data = snapshot.val();
    await update(ref(database, `users/${uid}`), { active: !data.active });
  }
});

loadUsers();
