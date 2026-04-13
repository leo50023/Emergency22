"use client";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
} from "firebase/auth";
import { createUserProfile } from "./users";
import { initializeFirebase } from ".";

const { auth } = initializeFirebase();

export async function signUpWithEmail(email: string, password: string, firstName: string, lastName: string) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  if (userCredential.user) {
    const role = email.toLowerCase() === 'vigiconnect.admin@example.com' ? 'admin' : 'communityMember';
    // Create a user profile document in Firestore
    await createUserProfile(userCredential.user.uid, {
      email: userCredential.user.email || "",
      role: role,
      firstName,
      lastName,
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

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const additionalInfo = getAdditionalUserInfo(result);

  if (additionalInfo?.isNewUser && result.user) {
    const nameParts = result.user.displayName?.split(" ") || [];
    const firstName = nameParts[0] || "New";
    const lastName = nameParts.slice(1).join(" ") || "User";
    const role = result.user.email?.toLowerCase() === 'vigiconnect.admin@example.com' ? 'admin' : 'communityMember';

    await createUserProfile(result.user.uid, {
      email: result.user.email || "",
      role: role,
      firstName,
      lastName
    });
  }
  return result;
}
