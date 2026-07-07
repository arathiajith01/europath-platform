import { useEffect, useState } from "react";
import { db } from "../api/firebase";
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, orderBy, query } from "firebase/firestore";
import { fetchCountries } from "../api/data";
import { setUserRoleAdmin } from "../api/user";

export default function Admin() {
  const [tab, setTab] = useState("universities");
  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <h2 className="text-3xl font-extrabold mb-1">Admin panel</h2>
      <p className="text-muted mb-7">Manage universities, scholarships, consultation requests, and user roles.</p>
      <div className="flex gap-2 mb-8 border-b border-border">
        {["universities", "consultRequests", "users"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-3 text-sm font-bold border-b-2 -mb-px ${tab === t ? "border-primary text-primary" : "border-transparent text-muted"}`}>
            {t === "consultRequests" ? "Consult requests" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "universities" && <UniversitiesAdmin />}
      {tab === "consultRequests" && <ConsultRequestsAdmin />}
      {tab === "users" && <UsersAdmin />}
    </div>
  );
}

function UniversitiesAdmin() {
  const [unis, setUnis] = useState([]);
  const [countries, setCountries] = useState([]);
  const [editing, setEditing] = useState(null); // uni object or "new"
  const [loading, setLoading] = useState(true);

  async function load() {
    const snap = await getDocs(collection(db, "universities"));
    setUnis(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  }
  useEffect(() => { load(); fetchCountries().then(setCountries); }, []);

  async function handleSave(form) {
    if (editing === "new") {
      await addDoc(collection(db, "universities"), form);
    } else {
      await updateDoc(doc(db, "universities", editing.id), form);
    }
    setEditing(null);
    load();
  }
  async function handleDelete(id) {
    if (!confirm("Delete this university? This cannot be undone.")) return;
    await deleteDoc(doc(db, "universities", id));
    load();
  }

  if (loading) return <div className="text-muted text-center py-16">Loading…</div>;

  return (
    <div>
      <button onClick={() => setEditing("new")} className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-sm mb-5">+ Add university</button>
      {editing && <UniversityForm initial={editing === "new" ? null : editing} countries={countries} onSave={handleSave} onCancel={() => setEditing(null)} />}
      <div className="space-y-2.5">
        {unis.map((u) => (
          <div key={u.id} className="bg-white border border-border rounded-xl p-4 flex justify-between items-center flex-wrap gap-3">
            <div>
              <div className="font-bold text-sm">{u.name}</div>
              <div className="text-xs text-muted2">{u.countryFlag} {u.countryName} — {u.city} — Tier {u.tier}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(u)} className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1.5">Edit</button>
              <button onClick={() => handleDelete(u.id)} className="text-xs font-bold text-red border border-red rounded-full px-3 py-1.5">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UniversityForm({ initial, countries, onSave, onCancel }) {
  const [form, setForm] = useState(initial || {
    name: "", city: "", notes: "", url: "", tier: 2, tags: [], countryCode: countries[0]?.code || "",
  });

  function set(field, value) { setForm((f) => ({ ...f, [field]: value })); }

  function handleSubmit(e) {
    e.preventDefault();
    const country = countries.find((c) => c.code === form.countryCode);
    onSave({
      ...form,
      tier: Number(form.tier),
      tags: Array.isArray(form.tags) ? form.tags : String(form.tags).split(",").map((s) => s.trim()).filter(Boolean),
      countryName: country?.name || form.countryName,
      countryFlag: country?.flag || form.countryFlag,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-bgsoft border border-border rounded-2xl p-5 mb-6 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input required placeholder="University name" value={form.name} onChange={(e) => set("name", e.target.value)} className="input" />
        <input required placeholder="City" value={form.city} onChange={(e) => set("city", e.target.value)} className="input" />
        <select required value={form.countryCode} onChange={(e) => set("countryCode", e.target.value)} className="input">
          {countries.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
        <select required value={form.tier} onChange={(e) => set("tier", e.target.value)} className="input">
          <option value={1}>Tier 1 — Highly competitive</option>
          <option value={2}>Tier 2 — Competitive</option>
          <option value={3}>Tier 3 — Moderate entry</option>
        </select>
      </div>
      <input placeholder="Official website URL" value={form.url || ""} onChange={(e) => set("url", e.target.value)} className="input" />
      <input placeholder="Tags, comma-separated (e.g. ENG, CS)" value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags} onChange={(e) => set("tags", e.target.value)} className="input" />
      <textarea placeholder="Short description" value={form.notes} onChange={(e) => set("notes", e.target.value)} className="input min-h-[70px]" />
      <div className="flex gap-2">
        <button type="submit" className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-sm">Save</button>
        <button type="button" onClick={onCancel} className="border border-borderstrong font-bold px-4 py-2.5 rounded-xl text-sm">Cancel</button>
      </div>
    </form>
  );
}

function ConsultRequestsAdmin() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(query(collection(db, "consultRequests"), orderBy("createdAt", "desc"))).then((snap) => {
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, []);

  async function markHandled(id) {
    await updateDoc(doc(db, "consultRequests", id), { status: "handled" });
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: "handled" } : r));
  }

  if (loading) return <div className="text-muted text-center py-16">Loading…</div>;
  if (requests.length === 0) return <div className="text-muted text-center py-16">No consultation requests yet.</div>;

  return (
    <div className="space-y-3">
      {requests.map((r) => (
        <div key={r.id} className="bg-white border border-border rounded-xl p-4">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <div className="font-bold text-sm">{r.name} <span className="text-muted2 font-normal">— {r.email}</span></div>
              <div className="text-xs text-muted2">{r.phone || "No phone"} · {r.level} · {(r.countries || []).join(", ") || "No countries specified"}</div>
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${r.status === "handled" ? "bg-green-bg text-green" : "bg-amber-bg text-amber"}`}>{r.status || "new"}</span>
          </div>
          {r.message && <p className="text-sm text-muted mt-2">{r.message}</p>}
          {r.resumeUrl && <a href={r.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary font-semibold block mt-2">View attached resume ↗</a>}
          {r.status !== "handled" && (
            <button onClick={() => markHandled(r.id)} className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1.5 mt-3">Mark as handled</button>
          )}
        </div>
      ))}
    </div>
  );
}

function UsersAdmin() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  async function handlePromote(makeAdmin) {
    setStatus("Working…");
    try {
      await setUserRoleAdmin(email, makeAdmin);
      setStatus(`✅ ${email} is now ${makeAdmin ? "an admin" : "a regular user"}. They need to sign out and back in.`);
    } catch (err) {
      setStatus(`❌ ${err.message || "Something went wrong."}`);
    }
  }

  return (
    <div className="max-w-md">
      <p className="text-sm text-muted mb-4">
        Promote or demote a user's role by email. The user must already have an account.
      </p>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" className="input mb-3" />
      <div className="flex gap-2">
        <button onClick={() => handlePromote(true)} className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-sm">Make admin</button>
        <button onClick={() => handlePromote(false)} className="border border-borderstrong font-bold px-4 py-2.5 rounded-xl text-sm">Remove admin</button>
      </div>
      {status && <p className="text-sm mt-3">{status}</p>}
    </div>
  );
}
