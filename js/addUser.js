import { auth, database } from './firebase.js';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set, get, child } from "firebase/database";

const addUserForm = document.getElementById('addUserForm');
const userMsg = document.getElementById('userMsg');

addUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const role = document.getElementById('role').value;

    try {
        // Check if username already exists
        const dbRef = ref(database);
        const snapshot = await get(child(dbRef, `users/${username}`));

        if (snapshot.exists()) {
            userMsg.style.color = 'red';
            userMsg.textContent = 'Username already exists!';
            return;
        }

        // Create Firebase Auth user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Store user info in Realtime DB
        await set(ref(database, `users/${username}`), {
            email: email,
            role: role,
            uid: userCredential.user.uid
        });

        userMsg.style.color = 'green';
        userMsg.textContent = 'User added successfully!';

        addUserForm.reset();

    } catch (error) {
        userMsg.style.color = 'red';
        userMsg.textContent = error.message;
    }
});
