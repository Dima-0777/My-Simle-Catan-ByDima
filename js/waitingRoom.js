
import { db, auth, userReady } from "../firebase.js";

import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Get HTML elements
const roomCodeDisplay = document.getElementById("roomCode");
const playerList = document.getElementById("playerList");
const playerCount = document.getElementById("playerCount");
const status = document.getElementById("status");

// Get room ID from URL
const params = new URLSearchParams(window.location.search);
const roomId = params.get("room");

async function startWaitingRoom() {

    try {

        await userReady;

        if (!roomId) {
            status.textContent = "No room ID provided.";
            return;
        }

        roomCodeDisplay.textContent = roomId;

        const playersRef = collection(db, "rooms", roomId, "players");

        // Listen for changes to the player list
        onSnapshot(playersRef, (snapshot) => {

            playerList.innerHTML = "";

            snapshot.forEach((playerDoc) => {

                const player = playerDoc.data();

                const listItem = document.createElement("li");
                listItem.textContent = player.displayName;

                playerList.appendChild(listItem);

            });

            const numberOfPlayers = snapshot.size;

            playerCount.textContent = numberOfPlayers + " / 4 players";

            if (numberOfPlayers >= 2) {
                status.textContent = "Players are ready to play!";
            } else {
                status.textContent = "Waiting for more players...";
            }

        }, (error) => {

            console.error(error);
            status.textContent = "Could not load players: " + error.message;

        });

    } catch (error) {

        console.error(error);
        status.textContent = "Error: " + error.message;

    }

}

startWaitingRoom();
