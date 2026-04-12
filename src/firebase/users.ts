"use client";

import { doc, serverTimestamp } from "firebase/firestore";
import { initializeFirebase, setDocumentNonBlocking } from ".";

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
    ...data,
    createdAt: serverTimestamp(),
  };
  // Uses non-blocking write
  setDocumentNonBlocking(userProfileRef, profileData, { merge: false });
}
