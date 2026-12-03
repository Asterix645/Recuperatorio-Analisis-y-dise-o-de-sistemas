
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDk3QEz7Mlfp7EuBdVcyBPoF7ZXn9bzio8",
    authDomain: "recuperatorio-18622.firebaseapp.com",
    projectId: "recuperatorio-18622",
    storageBucket: "recuperatorio-18622.firebasestorage.app",
    messagingSenderId: "557693078109",
    appId: "1:557693078109:web:7df63149257ec324761bb4",
    measurementId: "G-M8H72Z8FNT"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
