/**
 * scripts/setAdmin.js
 *
 * Bootstraps your first admin user. After this, admins can promote other users
 * from inside the Admin panel (which calls the setUserRoleAdmin Cloud Function) —
 * you only need to run this script once, manually, for the very first admin account.
 *
 * Usage:
 *   node setAdmin.js you@example.com
 */
const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");

const keyPath = path.join(__dirname, "serviceAccountKey.json");
if (!fs.existsSync(keyPath)) {
  console.error("❌ Missing scripts/serviceAccountKey.json — see seed.js header comment for how to get one.");
  process.exit(1);
}

const email = process.argv[2];
if (!email) {
  console.error("Usage: node setAdmin.js <email>");
  process.exit(1);
}

admin.initializeApp({ credential: admin.credential.cert(require(keyPath)) });

async function run() {
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { admin: true });
  await admin.firestore().collection("users").doc(user.uid).set(
    { role: "admin" },
    { merge: true }
  );
  console.log(`✅ ${email} (${user.uid}) is now an admin. They must sign out and back in for it to take effect.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
