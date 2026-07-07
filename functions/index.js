/**
 * functions/index.js — Cloud Functions entry point.
 *
 * Deployed with: firebase deploy --only functions
 * Requires Node 18+ runtime (set in functions/package.json "engines").
 */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { beforeUserCreated } = require("firebase-functions/v2/identity");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");
const { generateRecommendations, academicToScore } = require("./src/scoring");

admin.initializeApp();
setGlobalOptions({ region: "us-central1", maxInstances: 10 });

const db = admin.firestore();

// ============================================================================
// getRecommendations — the Match Finder, now server-side and data-driven.
// Called from the client with: httpsCallable(functions, 'getRecommendations')(profile)
// ============================================================================
exports.getRecommendations = onCall(async (request) => {
  const data = request.data || {};

  const profile = {
    academic: academicToScore(parseFloat(data.academic), data.academicUnit || "pct"),
    testType: data.testType || "none",
    testScore: data.testScore !== undefined ? parseFloat(data.testScore) : null,
    field: data.field || "GEN",
    budget: parseFloat(data.budget) || 8000,
    level: data.level || "Bachelor's",
    priority: data.priority || "balanced",
    countries: Array.isArray(data.countries) ? data.countries : [],
  };

  // Pull the full reference data. 206 universities / 29 countries is small enough
  // to fetch in one shot rather than paginating.
  const [uniSnap, countrySnap] = await Promise.all([
    db.collection("universities").get(),
    db.collection("countries").get(),
  ]);

  const universities = uniSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const countriesByCode = {};
  countrySnap.docs.forEach((d) => { countriesByCode[d.id] = { id: d.id, ...d.data() }; });

  const results = generateRecommendations(profile, universities, countriesByCode);

  // Log anonymized query for admin analytics (no PII beyond the requesting uid).
  await db.collection("matchQueries").add({
    uid: request.auth ? request.auth.uid : null,
    profile,
    resultCounts: { high: results.high.length, moderate: results.moderate.length, reach: results.reach.length },
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  }).catch(() => {}); // analytics logging should never break the actual response

  return results;
});

// ============================================================================
// setUserRoleAdmin — lets an existing admin promote another user by email.
// The very FIRST admin must be bootstrapped via scripts/setAdmin.js (see that file).
// ============================================================================
exports.setUserRoleAdmin = onCall(async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Only existing admins can promote other users.");
  }
  const { email, makeAdmin } = request.data || {};
  if (!email) throw new HttpsError("invalid-argument", "email is required.");

  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { admin: !!makeAdmin });
  await db.collection("users").doc(user.uid).set({ role: makeAdmin ? "admin" : "student" }, { merge: true });

  return { ok: true, uid: user.uid, admin: !!makeAdmin };
});

// ============================================================================
// beforeUserCreated — creates the corresponding Firestore user profile document
// the moment someone signs up through Firebase Auth (email/password or Google).
// ============================================================================
exports.createUserProfile = beforeUserCreated(async (event) => {
  const user = event.data;
  await db.collection("users").doc(user.uid).set({
    email: user.email || null,
    name: user.displayName || null,
    role: "student",
    academicProfile: {},
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});

// ============================================================================
// onConsultRequestCreated — sends a real email notification via Resend
// (https://resend.com — free tier covers a few thousand emails/month).
//
// Setup:
//   1. Create a free Resend account, verify a sending domain (or use their
//      shared onboarding domain for testing).
//   2. firebase functions:secrets:set RESEND_API_KEY
//   3. Set COUNSELLOR_EMAIL and FROM_EMAIL below via functions config or
//      simply edit the constants — they're not secrets.
// Until RESEND_API_KEY is set, this logs instead of throwing, so consult
// requests are never lost even before you've configured email.
// ============================================================================
const { defineSecret } = require("firebase-functions/params");
const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const COUNSELLOR_EMAIL = "arathiknair12@gmail.com";
const FROM_EMAIL = "EuroPath <onboarding@resend.dev>"; // swap for your verified domain in production

exports.onConsultRequestCreated = onDocumentCreated(
  { document: "consultRequests/{id}", secrets: [RESEND_API_KEY] },
  async (event) => {
    const data = event.data.data();
    const apiKey = RESEND_API_KEY.value();

    if (!apiKey) {
      console.log("[EuroPath] RESEND_API_KEY not set — skipping email send. Request logged:", data.email, data.countries);
      return;
    }

    const body = {
      from: FROM_EMAIL,
      to: [COUNSELLOR_EMAIL],
      subject: `New consultation request — ${data.name}`,
      text: [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || "—"}`,
        `Level: ${data.level}`,
        `Countries: ${(data.countries || []).join(", ") || "Not specified"}`,
        `Message: ${data.message || "—"}`,
        data.resumeUrl ? `Resume: ${data.resumeUrl}` : (data.resumeNote || ""),
      ].join("\n"),
    };

    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!resp.ok) {
        console.error("[EuroPath] Resend API error:", resp.status, await resp.text());
      }
    } catch (err) {
      console.error("[EuroPath] Failed to send consult notification email:", err);
    }
  }
);
