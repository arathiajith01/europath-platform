/**
 * scripts/seed.js
 *
 * One-time (or repeatable) script that loads the EuroPath dataset — 29 countries,
 * 206 universities, 64 scholarships — into Firestore. Run this AFTER you've created
 * a Firebase project and downloaded a service account key.
 *
 * Usage:
 *   1. Firebase Console → Project Settings → Service Accounts → Generate new private key
 *   2. Save the downloaded file as scripts/serviceAccountKey.json (already gitignored)
 *   3. cd scripts && npm install && node seed.js
 *
 * Safe to re-run: it overwrites documents by deterministic ID rather than appending duplicates.
 */
const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

const keyPath = path.join(__dirname, "serviceAccountKey.json");
if (!fs.existsSync(keyPath)) {
  console.error(
    "\n❌ Missing scripts/serviceAccountKey.json\n" +
    "   Download it from Firebase Console → Project Settings → Service Accounts →\n" +
    "   'Generate new private key', then save it at that exact path.\n"
  );
  process.exit(1);
}

admin.initializeApp({ credential: admin.credential.cert(require(keyPath)) });
const db = admin.firestore();

const countries = require("./data/countries.json");
const panScholarships = require("./data/pan_scholarships.json");
const checklist = require("./data/checklist.json");
const tuitionEstimate = require("./data/tuition_estimate.json");

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seed() {
  const batchSize = 400; // Firestore batch limit is 500 writes
  let batch = db.batch();
  let opCount = 0;
  let uniCount = 0;

  async function commitIfNeeded() {
    if (opCount >= batchSize) {
      await batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  }

  for (const c of countries) {
    const countryRef = db.collection("countries").doc(c.code);
    const { universities, ...countryData } = c;
    batch.set(countryRef, {
      ...countryData,
      tuitionEstimateEUR: tuitionEstimate[c.code] || 8000,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    opCount++;
    await commitIfNeeded();

    for (const u of universities) {
      const uniId = `${c.code}-${slugify(u.name)}`;
      const uniRef = db.collection("universities").doc(uniId);
      batch.set(uniRef, {
        ...u,
        countryCode: c.code,
        countryName: c.name,
        countryFlag: c.flag,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      opCount++;
      uniCount++;
      await commitIfNeeded();
    }
  }

  for (const s of panScholarships) {
    const id = slugify(s.name);
    batch.set(db.collection("panScholarships").doc(id), s);
    opCount++;
    await commitIfNeeded();
  }

  batch.set(db.collection("config").doc("checklist"), { items: checklist });
  opCount++;

  await batch.commit();
  console.log(`✅ Seeded ${countries.length} countries, ${uniCount} universities, ${panScholarships.length} pan-European scholarships.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
