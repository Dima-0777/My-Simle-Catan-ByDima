
import { db, userReady } from "../firebase.js";

import {
  doc,
  collection,
  onSnapshot,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const roomCode = new URLSearchParams(window.location.search).get("room");

const roomCodeHeading = document.getElementById("roomCode");
const playerList = document.getElementById("playerList");
const playerCountText = document.getElementById("playerCount");
const statusText = document.getElementById("status");
const startGameButton = document.getElementById("startGame");

if (!roomCode) {
  statusText.textContent = "No room code was provided.";
  throw new Error("Missing room code.");
}

roomCodeHeading.textContent = `Room: ${roomCode}`;

const roomRef = doc(db, "rooms", roomCode);
const playersRef = collection(db, "rooms", roomCode, "players");

let currentUser = null;
let currentRoom = null;

userReady.then((user) => {
  currentUser = user;
  updateStartButton();
}).catch((error) => {
  console.error("Authentication error:", error);
  statusText.textContent = "Could not identify your player.";
});

// Watch the room itself.
onSnapshot(roomRef, (snapshot) => {
  if (!snapshot.exists()) {
    statusText.textContent = "This room does not exist.";
    startGameButton.hidden = true;
    return;
  }

  currentRoom = snapshot.data();

  updateStartButton();

  if (currentRoom.status === "playing") {
    window.location.replace(`Game.html?room=${roomCode}`);
  }
}, (error) => {
  console.error(error);
  statusText.textContent = "Could not load room information.";
});

// Watch the players inside the room.
onSnapshot(playersRef, (snapshot) => {
  playerList.innerHTML = "";

  snapshot.forEach((playerDocument) => {
    const player = playerDocument.data();
    const listItem = document.createElement("li");

    listItem.textContent = player.displayName;

    if (currentRoom && playerDocument.id === currentRoom.hostUid) {
      listItem.textContent += " (HOST)";
    }

    playerList.appendChild(listItem);
  });

  playerCountText.textContent = `${snapshot.size} / 4 players`;

  if (snapshot.size >= 2) {
    statusText.textContent = "Enough players! The host can start the game.";
  } else {
    statusText.textContent = "Waiting for at least 2 players...";
  }

  updateStartButton();
}, (error) => {
  console.error(error);
  statusText.textContent = "Could not load players.";
});

function updateStartButton() {
  if (!currentRoom || !currentUser) {
    startGameButton.hidden = true;
    return;
  }

  const isHost = currentUser.uid === currentRoom.hostUid;

  startGameButton.hidden = !isHost;
  startGameButton.disabled = currentRoom.playerCount < 2;

  if (!isHost || currentRoom.playerCount < 2) {
    startGameButton.textContent = "Waiting for another player...";
  } else {
    startGameButton.textContent = "Start Game";
  }
}

startGameButton.addEventListener("click", async () => {
  if (!currentRoom || !currentUser) return;
  if (currentUser.uid !== currentRoom.hostUid) return;

  if (currentRoom.playerCount < 2) {
    statusText.textContent = "You need at least 2 players to start.";
    return;
  }

  startGameButton.disabled = true;
  statusText.textContent = "Starting game...";

  try {
    await updateDoc(roomRef, {
      status: "playing",
      startedAt: serverTimestamp()
    });
    // The room listener will redirect everyone.
  } catch (error) {
    console.error(error);
    statusText.textContent = "Could not start the game.";
    startGameButton.disabled = false;
  }
});
