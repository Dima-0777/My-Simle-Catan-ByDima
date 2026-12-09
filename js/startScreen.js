
import { db, auth, userReady } from "../firebase.js";

import {
    collection,
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Get the Create Room button
const createRoomButton = document.getElementById("createRoom");

// Create a new room when clicked
createRoomButton.addEventListener("click", async () => {

    try {
        createRoomButton.disabled = true;
        createRoomButton.textContent = "Creating room...";

        // Wait until Firebase has identified the player
        const result = await userReady;
        const player = result.user;

        // Generate a unique Firestore room ID
        const roomRef = doc(collection(db, "rooms"));

        // Create the room
        await setDoc(roomRef, {
            hostUid: player.uid,
            status: "waiting",
            maxPlayers: 4,
            createdAt: serverTimestamp()
        });

        // Register the host as a player in the room
        await setDoc(
            doc(db, "rooms", roomRef.id, "players", player.uid),
            {
                displayName: "Player 1",
                joinedAt: serverTimestamp()
            }
        );

        // Show the room ID
        alert("Room created successfully!\nRoom code: " + roomRef.id);

        console.log("Room created:", roomRef.id);

    } catch (error) {

        console.error("Error creating room:", error);
        alert("Could not create room: " + error.message);

    } finally {
        createRoomButton.disabled = false;
        createRoomButton.textContent = "Create Room";
    }

});
