import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchFavorites, fetchApplications, addApplication, updateApplication, deleteApplication, APPLICATION_STATUSES } from "../api/user";
import { fetchDocuments, uploadDocument, deleteDocument } from "../api/documents";
import { fetchUniversities } from "../api/data";

const STATUS_COLORS = {
  researching: "bg-bgsoft text-muted", preparing: "bg-primary-light text-primary-dark",
  submitted: "bg-amber-bg text-amber", accepted: "bg-green-bg text-green", rejected: "bg-red-bg text-red",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("favorites");
  const [favorites, setFavorites] = useState([]);
  const [applications, setApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [allUnis, setAllUnis] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([fetchFavorites(user.uid), fetchApplications(user.uid), fetchDocuments(user.uid), fetchUniversities()])
      .then(([f, a, d, u]) => { setFavorites(f); setApplications(a); setDocuments(d); setAllUnis(u); setLoading(false); });
  }, [user]);

  async function handleRemoveFavorite(uniId) {
    const uni = allUnis.find((u) => u.id === uniId) || { id: uniId };
    const { toggleFavorite } = await import("../api/user");
    await toggleFavorite(user.uid, uni, true);
    setFavorites((prev) => prev.filter((f) => f.id !== uniId));
  }

  async function handleTrackApplication(uniId) {
    const uni = allUnis.find((u) => u.id === uniId);
    if (!uni) return;
    const ref = await addApplication(user.uid, {
      universityId: uni.id, universityName: uni.name, countryCode: uni.countryCode, countryName: uni.countryName,
    });
    setApplications((prev) => [...prev, { id: ref.id, universityId: uni.id, universityName: uni.name, countryName: uni.countryName, status: "researching" }]);
  }

  async function handleStatusChange(appId, status) {
    await updateApplication(user.uid, appId, { status });
    setApplications((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a));
  }

  async function handleDeleteApp(appId) {
    await deleteApplication(user.uid, appId);
    setApplications((prev) => prev.filter((a) => a.id !== appId));
  }

  async function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const doc = await uploadDocument(user.uid, file);
    setDocuments((prev) => [...prev, doc]);
  }

  async function handleDeleteDoc(docId, storagePath) {
    await deleteDocument(user.uid, docId, storagePath);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  }

  if (loading) return <div className="text-center text-muted py-24">Loading your dashboard…</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-14">
      <h2 className="text-3xl font-extrabold mb-1">Your dashboard</h2>
      <p className="text-muted mb-7">Welcome back{user.displayName ? `, ${user.displayName}` : ""}.</p>

      <div className="flex gap-2 mb-8 border-b border-border">
        {["favorites", "applications", "documents"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-3 text-sm font-bold capitalize border-b-2 -mb-px ${tab === t ? "border-primary text-primary" : "border-transparent text-muted"}`}>
            {t} {t === "favorites" && `(${favorites.length})`} {t === "applications" && `(${applications.length})`} {t === "documents" && `(${documents.length})`}
          </button>
        ))}
      </div>

      {tab === "favorites" && (
        <div className="space-y-3">
          {favorites.length === 0 && <Empty text="No favorites yet. Browse Universities and tap the heart icon to save one." />}
          {favorites.map((f) => (
            <div key={f.id} className="bg-white border border-border rounded-xl p-4 flex justify-between items-center flex-wrap gap-3">
              <div>
                <div className="font-bold text-sm">{f.universityName}</div>
                <div className="text-xs text-muted2">{f.countryName}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleTrackApplication(f.id)} className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1.5">Track application</button>
                <button onClick={() => handleRemoveFavorite(f.id)} className="text-xs font-bold text-red border border-red rounded-full px-3 py-1.5">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "applications" && (
        <div className="space-y-3">
          {applications.length === 0 && <Empty text="No applications tracked yet. Save a favorite, then click 'Track application'." />}
          {applications.map((a) => (
            <div key={a.id} className="bg-white border border-border rounded-xl p-4 flex justify-between items-center flex-wrap gap-3">
              <div>
                <div className="font-bold text-sm">{a.universityName}</div>
                <div className="text-xs text-muted2">{a.countryName}</div>
              </div>
              <div className="flex items-center gap-2">
                <select value={a.status} onChange={(e) => handleStatusChange(a.id, e.target.value)}
                  className={`text-xs font-bold rounded-full px-3 py-1.5 border-0 ${STATUS_COLORS[a.status]}`}>
                  {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => handleDeleteApp(a.id)} className="text-xs font-bold text-muted2">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "documents" && (
        <div>
          <label className="block border-[1.5px] border-dashed border-borderstrong rounded-xl p-6 text-center text-sm text-muted cursor-pointer hover:border-primary bg-bgsoft mb-5">
            📄 Click to upload a resume, transcript, or other document (PDF/Word, max 10MB)
            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleUpload} />
          </label>
          <div className="space-y-2.5">
            {documents.length === 0 && <Empty text="No documents uploaded yet." />}
            {documents.map((d) => (
              <div key={d.id} className="bg-white border border-border rounded-xl p-4 flex justify-between items-center flex-wrap gap-3">
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-sm text-primary">{d.name}</a>
                <button onClick={() => handleDeleteDoc(d.id, d.storagePath)} className="text-xs font-bold text-red">Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Empty({ text }) {
  return <div className="text-center text-muted py-14 bg-bgsoft border-[1.5px] border-dashed border-borderstrong rounded-2xl">{text}</div>;
}
