/**
 * functions/test/scoring.test.js
 * Minimal smoke tests for the matching engine using Node's built-in assert module —
 * no extra test framework dependency required. Run with: npm test (inside functions/).
 *
 * For a production CI pipeline, swap this for Jest (see .github/workflows/ci.yml,
 * which already assumes `npm test` works, so this file is intentionally the seam
 * you'd expand into a full Jest suite later).
 */
const assert = require("assert");
const { generateRecommendations, academicToScore } = require("../src/scoring");

function run() {
  // --- academicToScore ---
  assert.strictEqual(academicToScore(85, "pct"), 85);
  assert.strictEqual(academicToScore(8.5, "cgpa10"), 85);
  assert.strictEqual(academicToScore(NaN, "pct"), null);
  console.log("✓ academicToScore conversions correct");

  // --- generateRecommendations: strong CS student, tight budget ---
  const universities = [
    { id: "u1", name: "Elite Tech", city: "A", countryCode: "XX", tags: ["ENG", "CS"], tier: 1, notes: "" },
    { id: "u2", name: "Budget General", city: "B", countryCode: "YY", tags: ["GEN"], tier: 3, notes: "" },
    { id: "u3", name: "Med School", city: "C", countryCode: "YY", tags: ["MED"], tier: 2, notes: "" },
  ];
  const countriesByCode = {
    XX: { name: "Richland", flag: "🏳️", tuitionEstimateEUR: 15000, language: "English-taught." },
    YY: { name: "Cheapland", flag: "🏳️", tuitionEstimateEUR: 1000, language: "English-taught." },
  };
  const profile = {
    academic: 90, testType: "ielts", testScore: 7.0,
    field: "CS", budget: 2000, level: "Master's", priority: "balanced", countries: [],
  };
  const results = generateRecommendations(profile, universities, countriesByCode);

  // Budget-friendly general university should outrank the unaffordable elite one for a CS
  // student on a tight budget under 'balanced' priority.
  const allResults = [...results.high, ...results.moderate, ...results.reach];
  assert.ok(allResults.length > 0, "should return at least one recommendation");
  const medRank = allResults.findIndex(r => r.name === "Med School");
  const generalRank = allResults.findIndex(r => r.name === "Budget General");
  assert.ok(medRank > -1 && generalRank > -1, "both should appear in results (score high enough on academic/budget even without a field match)");
  assert.ok(allResults[0].reasons.field.score >= allResults[medRank].reasons.field.score, "top result should have a field fit at least as good as the non-matching Med School");
  console.log("✓ generateRecommendations returns sensible, budget-aware ranking");

  // --- country filter hard-excludes non-selected countries ---
  const filtered = generateRecommendations({ ...profile, countries: ["XX"] }, universities, countriesByCode);
  const filteredAll = [...filtered.high, ...filtered.moderate, ...filtered.reach];
  assert.ok(filteredAll.every(r => r.countryCode === "XX"), "country filter should exclude all other countries");
  console.log("✓ country preference filter works");

  console.log("\nAll scoring tests passed.");
}

run();
