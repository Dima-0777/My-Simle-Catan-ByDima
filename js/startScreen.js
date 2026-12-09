
import { db, auth, userReady } from "../firebase.js";

import {
  collection,
  doc,
  setDoc,
  serverTimestamp,
  runTransaction
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const playerNameInput = document.getElementById("playerName");
const roomCodeInput = document.getElementById("roomCode");
const createRoomButton = document.getElementById("createRoom");
const joinRoomButton = document.getElementById("joinRoom");
const statusText = document.getElementById("status");

createRoomButton.addEventListener("click", createRoom);
joinRoomButton.addEventListener("click", joinRoom);

async function createRoom() {
  const playerName = playerNameInput.value.trim();

  if (!playerName) {
    statusText.textContent = "Please enter your name.";
    return;
  }

  try {
    statusText.textContent = "Creating room...";

    const user = await userReady;

    console.log("USER:", user);
    console.log("USER UID:", user?.uid);
    
    if (!user?.uid) {
      throw new Error("Firebase authentication did not return a valid user.");
    }

    // Stop if authentication hasn't worked.
    if (!user || !user.uid) {
      throw new Error("No authenticated user ID found.");
    }

    console.log("Authenticated user ID:", user.uid);

    const roomRef = doc(collection(db, "rooms"));

    await setDoc(roomRef, {
      hostUid: user.uid,
      status: "waiting",
      maxPlayers: 4,
      playerCount: 1,
      createdAt: serverTimestamp()
    });

    const playerRef = doc(db, "rooms", roomRef.id, "players", user.uid);

    await setDoc(playerRef, {
      displayName: playerName,
      joinedAt: serverTimestamp()
    });

    window.location.href =
      `waiting_Room.html?room=${roomRef.id}`;

  } catch (error) {
    console.error("Room creation failed:", error);
    statusText.textContent = "Could not create room: " + error.message;
  }
}
async function joinRoom() {
  const playerName = playerNameInput.value.trim();
  const roomCode = roomCodeInput.value.trim();

  if (!playerName || !roomCode) {
    statusText.textContent = "Enter your name and room code.";
    return;
  }

  try {
    statusText.textContent = "Joining room...";

    const user = await userReady;
    const roomRef = doc(db, "rooms", roomCode);
    const playerRef = doc(db, "rooms", roomCode, "players", user.uid);

    await runTransaction(db, async (transaction) => {
      const roomSnapshot = await transaction.get(roomRef);
      const playerSnapshot = await transaction.get(playerRef);

      if (!roomSnapshot.exists()) {
        throw new Error("Room not found.");
      }

      const room = roomSnapshot.data();

      if (room.status !== "waiting") {
        throw new Error("This game has already started.");
      }

      if (playerSnapshot.exists()) {
        throw new Error("You have already joined this room.");
      }

      if (room.playerCount >= room.maxPlayers) {
        throw new Error("This room is full.");
      }

      transaction.update(roomRef, {
        playerCount: room.playerCount + 1
      });

      transaction.set(playerRef, {
        displayName: playerName,
        joinedAt: serverTimestamp()
      });
    });

    window.location.href =
      `waiting_Room.html?room=${roomCode}`;

  } catch (error) {
    console.error(error);
    statusText.textContent = error.message || "Could not join room.";
  }
}
