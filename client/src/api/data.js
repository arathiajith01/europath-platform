/**
 * src/api/data.js — Firestore reads for reference data (countries, universities,
 * scholarships). Public collections, so no auth required for these reads
 * (see firestore.rules).
 */
import { db } from "./firebase";
import { collection, getDocs, doc, getDoc, query, where } from "firebase/firestore";

let _countriesCache = null;
let _universitiesCache = null;

export async function fetchCountries() {
  if (_countriesCache) return _countriesCache;
  const snap = await getDocs(collection(db, "countries"));
  _countriesCache = snap.docs.map((d) => ({ code: d.id, ...d.data() }));
  return _countriesCache;
}

export async function fetchCountry(code) {
  const snap = await getDoc(doc(db, "countries", code));
  return snap.exists() ? { code: snap.id, ...snap.data() } : null;
}

export async function fetchUniversities() {
  if (_universitiesCache) return _universitiesCache;
  const snap = await getDocs(collection(db, "universities"));
  _universitiesCache = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return _universitiesCache;
}

export async function fetchUniversitiesByCountry(countryCode) {
  const q = query(collection(db, "universities"), where("countryCode", "==", countryCode));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchPanScholarships() {
  const snap = await getDocs(collection(db, "panScholarships"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchChecklist() {
  const snap = await getDoc(doc(db, "config", "checklist"));
  return snap.exists() ? snap.data().items : [];
}

export const FIELD_LABELS = {
  ENG: "Engineering", CS: "Computer Science/IT", BUS: "Business", MED: "Medicine",
  SCI: "Sciences", SOC: "Social Sciences/Law", ART: "Arts/Design", AGR: "Agriculture", GEN: "General/Broad",
};
export const TIER_LABELS = { 1: "Tier 1 — Highly competitive", 2: "Tier 2 — Competitive", 3: "Tier 3 — Moderate entry" };
