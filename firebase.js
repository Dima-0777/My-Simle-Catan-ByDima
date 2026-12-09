
import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getFirestore
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously
} from
"https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCwBJtA5LWDJy91pdEpp7pIhgyIzgvF6iM",
    authDomain: "catan-multiplayer-ed804.firebaseapp.com",
    projectId: "catan-multiplayer-ed804",
    storageBucket: "catan-multiplayer-ed804.firebasestorage.app",
    messagingSenderId: "1048522446666",
    appId: "1:1048522446666:web:11b0d10af5eaba98fd53b3"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);

export const userReady = signInAnonymously(auth).then((result) => {
  return result.user;
});
