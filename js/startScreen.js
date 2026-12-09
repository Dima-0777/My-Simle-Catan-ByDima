
import { db, auth, userReady } from "../firebase.js";

import {
    collection,
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Get HTML elements
const createRoomButton = document.getElementById("createRoom");
const joinRoomButton = document.getElementById("joinRoom");
const playerNameInput = document.getElementById("playerName");
const roomCodeInput = document.getElementById("roomCode");
const status = document.getElementById("status");


// Get and validate the player's name
function getPlayerName() {

    const name = playerNameInput.value.trim();

    if (!name) {
        alert("Please enter your player name!");
        return null;
    }

    return name;
}


// CREATE ROOM
createRoomButton.addEventListener("click", async () => {

    const playerName = getPlayerName();

    if (!playerName) return;

    try {

        createRoomButton.disabled = true;
        status.textContent = "Creating room...";

        const result = await userReady;
        const player = result.user;

        // Generate room ID
        const roomRef = doc(collection(db, "rooms"));

        // Create room
        await setDoc(roomRef, {
            hostUid: player.uid,
            status: "waiting",
            maxPlayers: 4,
            createdAt: serverTimestamp()
        });

        // Register host as a player
        await setDoc(
            doc(db, "rooms", roomRef.id, "players", player.uid),
            {
                displayName: playerName,
                joinedAt: serverTimestamp()
            }
        );

        window.location.href = "waiting_Room.html?room=" + roomRef.id;

        console.log("Room created:", roomRef.id);

    } catch (error) {

        console.error(error);
        status.textContent = "Could not create room: " + error.message;

    } finally {

        createRoomButton.disabled = false;

    }

});


// JOIN ROOM
joinRoomButton.addEventListener("click", async () => {

    const playerName = getPlayerName();

    if (!playerName) return;

    const roomCode = roomCodeInput.value.trim();

    if (!roomCode) {
        alert("Please enter a room code!");
        return;
    }

    try {

        joinRoomButton.disabled = true;
        status.textContent = "Joining room...";

        const result = await userReady;
        const player = result.user;

        // Register player in the selected room
        await setDoc(
            doc(db, "rooms", roomCode, "players", player.uid),
            {
                displayName: playerName,
                joinedAt: serverTimestamp()
            }
        );

        window.location.href = "waiting_Room.html?room=" + roomCode;

        console.log("Joined room:", roomCode);

    } catch (error) {

        console.error(error);
        status.textContent = "Could not join room: " + error.message;

    } finally {

        joinRoomButton.disabled = false;

    }

});
