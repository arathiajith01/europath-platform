/**
 * functions/src/scoring.js
 *
 * The data-driven matching engine. This is a transparent, rule-based scorer —
 * not a black-box ML model — so every score can be explained to the student.
 * It considers: academic profile, language test score, budget, field of study,
 * level of study, country preference, and a student-selected priority
 * (balanced / prestige / affordability).
 *
 * Kept as a plain module (no Firebase imports) so it can be unit-tested in isolation.
 */

const TIER_THRESHOLD = { 1: 85, 2: 75, 3: 65 };
const TIER_LABEL = { 1: "Highly competitive", 2: "Competitive", 3: "Moderate entry" };

function academicToScore(value, unit) {
  if (value === null || value === undefined || isNaN(value)) return null;
  return unit === "cgpa10" ? value * 10 : value;
}

function languageFitScore(testType, rawScore) {
  if (testType === "none" || rawScore === null || rawScore === undefined || isNaN(rawScore)) {
    return { score: 55, note: "No English test score provided — treated as unknown/neutral." };
  }
  let ielts = rawScore;
  if (testType === "toefl") ielts = (rawScore / 120) * 9;
  if (ielts >= 7.5) return { score: 100, note: `Strong English score (≈IELTS ${ielts.toFixed(1)}) — comfortably clears most requirements.` };
  if (ielts >= 6.5) return { score: 92, note: `Solid English score (≈IELTS ${ielts.toFixed(1)}) — meets typical Master's requirements.` };
  if (ielts >= 6.0) return { score: 80, note: `Meets the common minimum (≈IELTS ${ielts.toFixed(1)}) for many programmes.` };
  if (ielts >= 5.5) return { score: 60, note: `Below the common 6.0–6.5 threshold — may need a retake for some programmes.` };
  return { score: 35, note: `Well below typical requirements — a retake is strongly advised before applying.` };
}

function academicFitScore(academic, tier) {
  const threshold = TIER_THRESHOLD[tier];
  if (academic === null) return { score: 55, note: "No academic score provided — treated as unknown/neutral." };
  if (academic >= threshold) {
    const score = Math.min(100, 90 + (academic - threshold) / 2);
    return { score, note: `Your academic score is at or above the typical bar for ${TIER_LABEL[tier].toLowerCase()} institutions.` };
  }
  const score = Math.max(15, 90 - (threshold - academic) * 4);
  return { score, note: `Your academic score is below the typical bar for ${TIER_LABEL[tier].toLowerCase()} institutions — still worth applying if you have strong extracurriculars/essays.` };
}

function fieldFitScore(tags, field) {
  if (tags.includes(field)) return { score: 100, note: "Directly matches your chosen field of study." };
  if (tags.includes("GEN")) return { score: 55, note: "Broad/general university — likely offers your field, but it isn't a named strength." };
  return { score: 20, note: "This university isn't known for your chosen field — check its specific programme list before applying." };
}

function budgetFitScore(budget, estTuition) {
  if (budget >= estTuition) return { score: 100, note: "Comfortably within your stated budget." };
  const score = Math.max(10, 100 - ((estTuition - budget) / estTuition) * 150);
  return { score, note: "Likely above your stated budget — check scholarship options for this country." };
}

/**
 * @param {Object} profile
 * @param {number|null} profile.academic  - 0-100 normalized academic score
 * @param {string} profile.testType       - 'ielts' | 'toefl' | 'none'
 * @param {number|null} profile.testScore
 * @param {string} profile.field          - one of ENG/CS/BUS/MED/SCI/SOC/ART/AGR
 * @param {number} profile.budget         - annual tuition budget in EUR
 * @param {string} profile.level          - "Bachelor's" | "Master's" | "PhD"
 * @param {string} profile.priority       - 'balanced' | 'prestige' | 'affordability'
 * @param {string[]} profile.countries    - array of country codes, empty = all
 * @param {Array} universities            - array of university docs (with countryCode, tags, tier, notes...)
 * @param {Object} countriesByCode        - map countryCode -> country doc (for tuitionEstimateEUR, language, name, flag)
 */
function generateRecommendations(profile, universities, countriesByCode) {
  const langFit = languageFitScore(profile.testType, profile.testScore);

  let weights;
  if (profile.priority === "prestige") weights = { a: 0.40, f: 0.30, b: 0.10, l: 0.20, tier: 1 };
  else if (profile.priority === "affordability") weights = { a: 0.25, f: 0.30, b: 0.35, l: 0.10, tier: 0 };
  else weights = { a: 0.35, f: 0.30, b: 0.20, l: 0.15, tier: 0.3 };

  const tierBonusMap = { 1: 15, 2: 5, 3: 0 };

  const results = [];

  for (const u of universities) {
    const country = countriesByCode[u.countryCode];
    if (!country) continue;
    if (profile.countries && profile.countries.length && !profile.countries.includes(u.countryCode)) continue;

    const academic = academicFitScore(profile.academic, u.tier);
    const field = fieldFitScore(u.tags || [], profile.field);
    const budget = budgetFitScore(profile.budget, country.tuitionEstimateEUR || 8000);

    let lang = langFit.score;
    let langNote = langFit.note;
    if (profile.level === "Bachelor's" && /mostly .*-taught|require B2|require.*German|require Slovak|require Czech|require Polish/i.test(country.language || "")) {
      lang = Math.max(10, lang - 15);
      langNote += " This country's Bachelor's programmes often require the local language too — factor that in.";
    }

    const tierBonus = tierBonusMap[u.tier];
    let overall =
      weights.a * academic.score +
      weights.f * field.score +
      weights.b * budget.score +
      weights.l * lang +
      weights.tier * tierBonus;
    overall = Math.max(0, Math.min(100, overall));

    let bucket;
    if (overall >= 75) bucket = "high";
    else if (overall >= 50) bucket = "moderate";
    else if (overall >= 25) bucket = "reach";
    else continue; // too low to be a meaningful suggestion

    results.push({
      universityId: u.id,
      name: u.name,
      city: u.city,
      countryCode: u.countryCode,
      countryName: country.name,
      countryFlag: country.flag,
      tier: u.tier,
      tierLabel: TIER_LABEL[u.tier],
      notes: u.notes,
      url: u.url || null,
      score: Math.round(overall),
      bucket,
      reasons: {
        academic: { score: Math.round(academic.score), note: academic.note },
        field: { score: Math.round(field.score), note: field.note },
        budget: { score: Math.round(budget.score), note: budget.note },
        language: { score: Math.round(lang), note: langNote },
      },
    });
  }

  results.sort((a, b) => b.score - a.score);

  return {
    high: results.filter((r) => r.bucket === "high").slice(0, 10),
    moderate: results.filter((r) => r.bucket === "moderate").slice(0, 10),
    reach: results.filter((r) => r.bucket === "reach").slice(0, 8),
  };
}

module.exports = { generateRecommendations, academicToScore, TIER_THRESHOLD, TIER_LABEL };
