// ====== FIREBASE CONFIGURATION ======
// सबसे पहले Firebase Console (https://console.firebase.google.com) पर जाकर
// एक नया प्रोजेक्ट बनाइए और नीचे की जगह अपनी details डालिए 👇

const firebaseConfig = {
  apiKey: "AIzaSyAgkKL5Ud318EZbB4lIHigLKzcLW_26SFQ",
  authDomain: "coachingreceipt.firebaseapp.com",
  databaseURL: "https://coachingreceipt-default-rtdb.firebaseio.com",
  projectId: "coachingreceipt",
  storageBucket: "coachingreceipt.firebasestorage.app",
  messagingSenderId: "757935073531",
  appId: "1:757935073531:web:d769dc56ebc920c47f285e"
};

// ====== INITIALIZE FIREBASE ======
firebase.initializeApp(firebaseConfig);
console.log("Firebase connected ✅");

// ====== TEST CONNECTION ======
const db = firebase.database();
db.ref("test").set({
  message: "Firebase connected successfully!"
});