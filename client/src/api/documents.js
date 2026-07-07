/**
 * src/api/documents.js — resume/CV upload to Firebase Storage, with metadata
 * mirrored into Firestore so it shows up in the student's Dashboard.
 */
import { storage, db } from "./firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { collection, addDoc, deleteDoc, doc, getDocs, serverTimestamp } from "firebase/firestore";

export async function uploadDocument(uid, file) {
  const path = `users/${uid}/documents/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);

  const docRef = await addDoc(collection(db, "users", uid, "documents"), {
    name: file.name,
    storagePath: path,
    url,
    size: file.size,
    type: file.type,
    uploadedAt: serverTimestamp(),
  });
  return { id: docRef.id, name: file.name, url, storagePath: path };
}

export async function fetchDocuments(uid) {
  const snap = await getDocs(collection(db, "users", uid, "documents"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteDocument(uid, docId, storagePath) {
  await deleteObject(ref(storage, storagePath)).catch(() => {}); // ignore if already gone
  await deleteDoc(doc(db, "users", uid, "documents", docId));
}
