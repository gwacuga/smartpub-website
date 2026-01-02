import { auth, database } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const errorMsg = document.getElementById("errorMsg");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      emailInput.value.trim(),
      passwordInput.value.trim()
    );

    const uid = userCredential.user.uid;

    const snapshot = await get(ref(database, `users/${uid}`));
    if (!snapshot.exists()) throw new Error("User profile not found");

    const userData = snapshot.val();

    localStorage.setItem("username", userData.name);
    localStorage.setItem("role", userData.role);

    if (userData.role === "admin") window.location.href = "admin.html";
    else window.location.href = "cashier.html";

  } catch (error) {
    errorMsg.textContent = error.message;
  }
});
