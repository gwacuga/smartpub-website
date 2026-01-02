import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBBOBWHcex862Sf3aiYANV3B5wWRYGPITk",
  authDomain: "smartpub-db.firebaseapp.com",
  databaseURL: "https://smartpub-db-default-rtdb.firebaseio.com",
  projectId: "smartpub-db",
  storageBucket: "smartpub-db.appspot.com",
  messagingSenderId: "340890576625",
  appId: "1:340890576625:web:071f63480d5eb661c46b50"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
