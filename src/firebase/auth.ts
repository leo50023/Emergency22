"use client";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { createUserProfile } from "./users";
import { initializeFirebase } from ".";

const { auth } = initializeFirebase();

export async function signUpWithEmail(email: string, password: string) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  if (userCredential.user) {
    const role = email.toLowerCase() === 'vigiconnect.admin@example.com' ? 'admin' : 'communityMember';
    // Create a user profile document in Firestore
    await createUserProfile(userCredential.user.uid, {
      email: userCredential.user.email || "",
      role: role,
    });
  }
  return userCredential;
}

export function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function signOut() {
  return firebaseSignOut(auth);
}

    