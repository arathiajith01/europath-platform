import { useState, useEffect } from "react";
import { fetchCountries } from "../api/data";
import { getRecommendations } from "../api/user";
import { uploadDocument } from "../api/documents";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const FIELDS = [
  ["ENG", "Engineering & Technology"], ["CS", "Computer Science & IT"], ["BUS", "Business & Management"],
  ["MED", "Medicine & Health Sciences"], ["SCI", "Natural Sciences"], ["SOC", "Social Sciences, Law & Humanities"],
  ["ART", "Arts, Architecture & Design"], ["AGR", "Agriculture & Life Sciences"],
];

export default function MatchFinder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [level, setLevel] = useState("Bachelor's");
  const [priority, setPriority] = useState("balanced");
  const [academic, setAcademic] = useState("");
  const [academicUnit, setAcademicUnit] = useState("pct");
  const [testType, setTestType] = useState("ielts");
  const [testScore, setTestScore] = useState("");
  const [field, setField] = useState("CS");
  const [budget, setBudget] = useState("15000");
  const [resumeFile, setResumeFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchCountries().then(setCountries); }, []);

  function toggleCountry(code) {
    setSelectedCountries((prev) => prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const data = await getRecommendations({
        academic, academicUnit, testType, testScore, field, level, priority,
        budget, countries: selectedCountries,
      });
      setResults(data);
      if (user && resumeFile) await uploadDocument(user.uid, resumeFile).catch(() => {});
    } catch (err) {
      console.error(err);
      setError("Couldn't reach the matching service. If you're running this locally, make sure Cloud Functions are deployed or the emulator is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Programme Matcher</span>
      <h2 className="text-3xl font-extrabold mb-2">Find your most realistic universities</h2>
      <p className="text-muted mb-8 max-w-2xl">
        This is a rule-based estimate — it scores every university in our database against your profile on academic fit,
        field match, budget, and language readiness. <b>It is not an admissions guarantee.</b> Use it to build a shortlist,
        then get a counsellor to sanity-check it.
      </p>

      <div className="grid lg:grid-cols-[1fr_1.35fr] gap-7 items-start">
        <form onSubmit={handleSubmit} className="bg-white border border-border rounded-2xl shadow-sm2 p-6 lg:sticky lg:top-24">
          <h3 className="font-bold text-[17px] mb-1">Your profile</h3>
          <p className="text-[13px] text-muted mb-5">Matching runs securely via a Cloud Function — your data isn't stored beyond an anonymized query log.</p>

          <Field label="Highest academic score">
            <div className="grid grid-cols-2 gap-2.5">
              <input type="number" min="0" max="100" step="0.1" value={academic} onChange={(e) => setAcademic(e.target.value)} placeholder="e.g. 82" className="input" />
              <select value={academicUnit} onChange={(e) => setAcademicUnit(e.target.value)} className="input">
                <option value="pct">% (out of 100)</option>
                <option value="cgpa10">CGPA (out of 10)</option>
              </select>
            </div>
          </Field>

          <Field label="English test score" hint="(leave blank if not taken yet)">
            <div className="grid grid-cols-2 gap-2.5">
              <select value={testType} onChange={(e) => setTestType(e.target.value)} className="input">
                <option value="ielts">IELTS</option><option value="toefl">TOEFL iBT</option><option value="none">Not taken yet</option>
              </select>
              <input type="number" min="0" max="120" step="0.5" value={testScore} onChange={(e) => setTestScore(e.target.value)} placeholder="e.g. 6.5" className="input" />
            </div>
          </Field>

          <Field label="Level of study">
            <PillGroup options={["Bachelor's", "Master's", "PhD"]} value={level} onChange={setLevel} />
          </Field>

          <Field label="Field of study">
            <select value={field} onChange={(e) => setField(e.target.value)} className="input">
              {FIELDS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>

          <Field label="Budget you can fund per year" hint="(tuition only, in €)">
            <select value={budget} onChange={(e) => setBudget(e.target.value)} className="input">
              <option value="1000">Under €1,000 (free/near-free tuition only)</option>
              <option value="3000">Up to €3,000</option>
              <option value="6000">Up to €6,000</option>
              <option value="10000">Up to €10,000</option>
              <option value="15000">Up to €15,000</option>
              <option value="30000">€15,000+ / not a constraint</option>
            </select>
          </Field>

          <Field label="What matters most to you?">
            <PillGroup options={["balanced", "prestige", "affordability"]} labels={["Balanced", "Ranking / prestige", "Lowest cost"]} value={priority} onChange={setPriority} />
          </Field>

          <Field label="Preferred countries" hint="(optional — leave blank to search all)">
            <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto border border-border rounded-xl p-2.5 bg-bgsoft">
              {countries.map((c) => (
                <label key={c.code} className="flex items-center gap-1.5 text-xs">
                  <input type="checkbox" checked={selectedCountries.includes(c.code)} onChange={() => toggleCountry(c.code)} />
                  {c.flag} {c.name}
                </label>
              ))}
            </div>
          </Field>

          <Field label="Upload your resume/CV" hint="(optional)">
            <label className="block border-[1.5px] border-dashed border-borderstrong rounded-xl p-4 text-center text-[13px] text-muted cursor-pointer hover:border-primary bg-bgsoft">
              {resumeFile ? `✅ ${resumeFile.name}` : "📄 Click to attach a PDF or Word file"}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setResumeFile(e.target.files[0])} />
            </label>
            {resumeFile && !user && <p className="text-[11.5px] text-muted2 mt-1.5">Sign in to have your resume saved with your account — otherwise it's only used for this session.</p>}
          </Field>

          <button type="submit" disabled={loading} className="w-full bg-primary text-white font-bold py-3.5 rounded-xl mt-2 hover:bg-primary-dark disabled:opacity-60">
            {loading ? "Finding matches…" : "Find my matches"}
          </button>
          {error && <p className="text-red text-xs mt-3">{error}</p>}
          <p className="text-[12px] text-muted2 mt-3 leading-relaxed">
            This tool estimates fit from general admissions patterns — it doesn't know your essays, recommendation letters,
            or a specific programme's exact cutoff. Treat the results as a starting shortlist.
          </p>
        </form>

        <div>
          {!results && (
            <div className="bg-bgsoft border-[1.5px] border-dashed border-borderstrong rounded-2xl p-12 text-center text-muted">
              <span className="text-4xl block mb-2">🧭</span>
              Fill in your profile and hit <b>Find my matches</b> — your shortlist will appear here, split into High Chance, Target, and Reach.
            </div>
          )}
          {results && (
            <>
              <Bucket title="High chance" dotColor="bg-green" items={results.high} />
              <Bucket title="Target — realistic reach" dotColor="bg-amber" items={results.moderate} />
              <Bucket title="Ambitious reach" dotColor="bg-red" items={results.reach} />
              <div className="bg-ink rounded-2xl p-5 flex justify-between items-center gap-4 flex-wrap">
                <p className="text-[#C9CAD6] text-[13.5px] m-0">Want a real person to sanity-check this shortlist?</p>
                <button onClick={() => navigate("/consult")} className="bg-primary text-white font-bold px-5 py-2.5 rounded-xl text-[13.5px]">Get counsellor review →</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="mb-4">
      <label className="block text-[13px] font-bold text-ink mb-1.5">{label} {hint && <span className="text-[11.5px] text-muted2 font-medium">{hint}</span>}</label>
      {children}
    </div>
  );
}
function PillGroup({ options, labels, value, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {options.map((opt, i) => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={`border-[1.5px] rounded-full px-3.5 py-2 text-[13px] font-semibold ${value === opt ? "bg-ink border-ink text-white" : "border-borderstrong text-muted bg-white"}`}>
          {labels ? labels[i] : opt}
        </button>
      ))}
    </div>
  );
}
function Bucket({ title, dotColor, items }) {
  return (
    <div className="mb-7">
      <h4 className="text-[15px] font-bold flex items-center gap-2.5 mb-3.5">
        <span className={`w-2.5 h-2.5 rounded-full inline-block ${dotColor}`} /> {title} ({items.length})
      </h4>
      {items.length === 0 && <div className="text-muted text-sm py-3">None in this range.</div>}
      {items.map((r) => (
        <div key={r.universityId} className="bg-white border border-border rounded-xl p-4 mb-2.5 shadow-xs">
          <div className="flex justify-between items-start gap-2.5 flex-wrap">
            <div>
              <div className="font-bold text-ink text-[15px]">{r.name}</div>
              <div className="text-[12.5px] text-muted2">{r.countryFlag} {r.countryName} — {r.city}</div>
            </div>
            <div className="font-extrabold text-primary bg-primary-light px-3 py-1.5 rounded-lg text-[15px]">{r.score}<span className="text-[10px] text-muted2">/100</span></div>
          </div>
          <div className="flex gap-1.5 flex-wrap mt-2.5">
            <Tag>Field fit: {r.reasons.field.score}%</Tag>
            <Tag>Academic fit: {r.reasons.academic.score}%</Tag>
            <Tag>Budget fit: {r.reasons.budget.score}%</Tag>
            <Tag>Language: {r.reasons.language.score}%</Tag>
            <Tag>{r.tierLabel}</Tag>
          </div>
          <p className="text-[13px] text-muted mt-2">{r.reasons.academic.note} {r.reasons.field.note}</p>
        </div>
      ))}
    </div>
  );
}
function Tag({ children }) {
  return <span className="text-[11px] bg-bgsoft border border-border px-2.5 py-1 rounded-full text-muted font-semibold">{children}</span>;
}
