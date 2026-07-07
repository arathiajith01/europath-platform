/**
 * src/api/user.js — everything that requires an authenticated user: the
 * recommendation engine call, favorites, application tracking, and the
 * consultation request form.
 */
import { db, functions, auth } from "./firebase";
import { httpsCallable } from "firebase/functions";
import {
  collection, doc, setDoc, deleteDoc, getDocs, addDoc, updateDoc, serverTimestamp,
} from "firebase/firestore";

// ---------- Recommendation engine ----------
export async function getRecommendations(profile) {
  const call = httpsCallable(functions, "getRecommendations");
  const result = await call(profile);
  return result.data; // { high: [...], moderate: [...], reach: [...] }
}

// ---------- Favorites ----------
export async function toggleFavorite(uid, university, isFavorited) {
  const ref = doc(db, "users", uid, "favorites", university.id);
  if (isFavorited) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, {
      universityName: university.name,
      countryCode: university.countryCode,
      countryName: university.countryName,
      addedAt: serverTimestamp(),
    });
  }
}

export async function fetchFavorites(uid) {
  const snap = await getDocs(collection(db, "users", uid, "favorites"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// ---------- Application tracking ----------
const APPLICATION_STATUSES = ["researching", "preparing", "submitted", "accepted", "rejected"];

export async function addApplication(uid, application) {
  return addDoc(collection(db, "users", uid, "applications"), {
    ...application,
    status: application.status || "researching",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateApplication(uid, appId, updates) {
  return updateDoc(doc(db, "users", uid, "applications", appId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteApplication(uid, appId) {
  return deleteDoc(doc(db, "users", uid, "applications", appId));
}

export async function fetchApplications(uid) {
  const snap = await getDocs(collection(db, "users", uid, "applications"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export { APPLICATION_STATUSES };

// ---------- Consultation requests ----------
export async function submitConsultRequest(payload) {
  return addDoc(collection(db, "consultRequests"), {
    ...payload,
    uid: auth.currentUser ? auth.currentUser.uid : null,
    createdAt: serverTimestamp(),
    status: "new",
  });
}

// ---------- Admin: promote/demote users ----------
export async function setUserRoleAdmin(email, makeAdmin) {
  const call = httpsCallable(functions, "setUserRoleAdmin");
  const result = await call({ email, makeAdmin });
  return result.data;
}
