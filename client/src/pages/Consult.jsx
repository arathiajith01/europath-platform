import { useState, useEffect } from "react";
import { fetchCountries } from "../api/data";
import { submitConsultRequest } from "../api/user";
import { uploadDocument } from "../api/documents";
import { useAuth } from "../context/AuthContext";

export default function Consult() {
  const { user } = useAuth();
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", level: "Bachelor's", message: "" });
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [resumeFile, setResumeFile] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => { fetchCountries().then(setCountries); }, []);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.displayName || "", email: f.email || user.email || "" }));
  }, [user]);

  function toggleCountry(name) {
    setSelectedCountries((prev) => prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setStatus("error"); setErrorMsg("Please fill in your name and email."); return;
    }
    setStatus("submitting"); setErrorMsg("");
    try {
      let resumeUrl = null;
      if (user && resumeFile) {
        const doc = await uploadDocument(user.uid, resumeFile);
        resumeUrl = doc.url;
      }
      await submitConsultRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        level: form.level,
        countries: selectedCountries,
        message: form.message.trim() || null,
        resumeUrl,
        resumeNote: !user && resumeFile ? `Attached locally as "${resumeFile.name}" — sign in next time to have it saved with your request.` : null,
      });
      setStatus("success");
      setForm({ name: "", email: "", phone: "", level: "Bachelor's", message: "" });
      setSelectedCountries([]); setResumeFile(null);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setErrorMsg("Something went wrong sending your request. Please try again in a moment.");
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Talk to someone</span>
      <h2 className="text-3xl font-extrabold mb-2">Get matched with a counsellor</h2>
      <p className="text-muted mb-8 max-w-xl">Tell us where you're headed and what stage you're at — a real person on our team will follow up.</p>

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10">
        <form onSubmit={handleSubmit} className="bg-white border border-border rounded-2xl shadow-sm2 p-7">
          {status === "success" ? (
            <div className="bg-green-bg border border-green rounded-xl p-6 text-center">
              <div className="text-3xl mb-2">✅</div>
              <h3 className="font-bold text-green mb-1">Request sent</h3>
              <p className="text-sm text-muted">We've received your details and will follow up by email shortly.</p>
              <button onClick={() => setStatus("idle")} className="mt-4 text-sm font-bold text-primary">Send another request</button>
            </div>
          ) : (
            <>
              <Row label="Full name *">
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="input" />
              </Row>
              <Row label="Email *">
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="input" />
              </Row>
              <Row label="Phone / WhatsApp">
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 ..." className="input" />
              </Row>
              <Row label="Level of study">
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="input">
                  <option>Bachelor's</option><option>Master's</option><option>MBA</option><option>PhD</option><option>Not sure yet</option>
                </select>
              </Row>
              <Row label="Countries you're interested in">
                <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto border border-border rounded-xl p-2.5 bg-bgsoft">
                  {countries.map((c) => (
                    <label key={c.code} className="flex items-center gap-1.5 text-xs">
                      <input type="checkbox" checked={selectedCountries.includes(c.name)} onChange={() => toggleCountry(c.name)} />
                      {c.flag} {c.name}
                    </label>
                  ))}
                </div>
              </Row>
              <Row label="Anything specific we should know?">
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Budget range, field of study, target intake, current profile..." className="input min-h-[80px]" />
              </Row>
              <Row label="Attach resume/CV (optional)">
                <label className="block border-[1.5px] border-dashed border-borderstrong rounded-xl p-4 text-center text-[13px] text-muted cursor-pointer hover:border-primary bg-bgsoft">
                  {resumeFile ? `✅ ${resumeFile.name}` : "📄 Click to attach a PDF or Word file"}
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setResumeFile(e.target.files[0])} />
                </label>
                {!user && resumeFile && <p className="text-[11.5px] text-muted2 mt-1.5">You're not signed in — your resume will be described in the request but not stored. <a href="/login" className="text-primary font-semibold">Sign in</a> to attach the actual file.</p>}
              </Row>
              <button type="submit" disabled={status === "submitting"} className="w-full bg-primary text-white font-bold py-3.5 rounded-xl mt-2 hover:bg-primary-dark disabled:opacity-60">
                {status === "submitting" ? "Sending…" : "Send my details"}
              </button>
              {status === "error" && <p className="text-red text-xs mt-3">{errorMsg}</p>}
              <p className="text-[12px] text-muted2 mt-3">Your request goes straight to our counselling team's queue — no email client required.</p>
            </>
          )}
        </form>

        <div>
          <h3 className="font-bold text-lg mb-4">Why talk to a counsellor?</h3>
          <WhyItem n={1} title="Your profile isn't generic.">Grades, budget, and target field change which of the 29 countries is actually realistic for you.</WhyItem>
          <WhyItem n={2} title="Scholarship timing is unforgiving.">Programmes like Stipendium Hungaricum, Eiffel, and DAAD have hard deadlines 6–10 months before intake.</WhyItem>
          <WhyItem n={3} title="Visa documentation gets rejected on small errors.">A second pair of eyes on your financial proof and SOP catches issues before the embassy does.</WhyItem>
          <WhyItem n={4} title="Rules change.">Norway and Finland shifted tuition policy in recent years — a counsellor tracks the current rules, not last year's.</WhyItem>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="mb-4">
      <label className="block text-[13px] font-bold text-ink mb-1.5">{label}</label>
      {children}
    </div>
  );
}
function WhyItem({ n, title, children }) {
  return (
    <div className="flex gap-3 mb-5">
      <div className="w-[26px] h-[26px] rounded-full border-[1.5px] border-primary text-primary font-extrabold text-sm flex items-center justify-center flex-shrink-0">{n}</div>
      <p className="text-sm text-muted m-0"><strong className="text-ink">{title}</strong> {children}</p>
    </div>
  );
}
