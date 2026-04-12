"use client";

import { doc, serverTimestamp } from "firebase/firestore";
import { initializeFirebase, setDocumentNonBlocking, updateDocumentNonBlocking } from ".";

const { firestore } = initializeFirebase();

/**
 * Creates a user profile document in Firestore.
 * @param uid The user's unique ID from Firebase Auth.
 * @param data The user profile data.
 */
export function createUserProfile(uid: string, data: { email: string; role: string; [key: string]: any }) {
  const userProfileRef = doc(firestore, "userProfiles", uid);
  const profileData = {
    id: uid,
    firstName: "New",
    lastName: "User",
    ...data,
    createdAt: serverTimestamp(),
  };
  // Uses non-blocking write
  setDocumentNonBlocking(userProfileRef, profileData, { merge: false });
}


/**
 * Updates a user's role in their Firestore profile.
 * @param uid The user's unique ID.
 * @param role The new role to assign.
 */
export function updateUserProfileRole(uid: string, role: string) {
  const userProfileRef = doc(firestore, "userProfiles", uid);
  updateDocumentNonBlocking(userProfileRef, { role });
}

    