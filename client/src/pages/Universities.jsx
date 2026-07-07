import { useEffect, useState, useMemo } from "react";
import { fetchUniversities, fetchCountries, FIELD_LABELS } from "../api/data";
import { fetchFavorites } from "../api/user";
import { useAuth } from "../context/AuthContext";
import UniversityRow from "../components/UniversityRow";

export default function Universities() {
  const { user } = useAuth();
  const [unis, setUnis] = useState([]);
  const [countries, setCountries] = useState([]);
  const [favIds, setFavIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [fieldFilter, setFieldFilter] = useState("");
  const [tierFilter, setTierFilter] = useState("");

  useEffect(() => {
    Promise.all([fetchUniversities(), fetchCountries()]).then(([u, c]) => {
      setUnis(u); setCountries(c); setLoading(false);
    });
    if (user) fetchFavorites(user.uid).then((favs) => setFavIds(new Set(favs.map((f) => f.id))));
  }, [user]);

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    return unis.filter((u) => {
      const matchesText = !t || u.name.toLowerCase().includes(t) || u.city.toLowerCase().includes(t) || (u.notes || "").toLowerCase().includes(t) || u.countryName.toLowerCase().includes(t);
      const matchesCountry = !countryFilter || u.countryCode === countryFilter;
      const matchesField = !fieldFilter || u.tags.includes(fieldFilter);
      const matchesTier = !tierFilter || String(u.tier) === tierFilter;
      return matchesText && matchesCountry && matchesField && matchesTier;
    });
  }, [unis, search, countryFilter, fieldFilter, tierFilter]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Directory · {unis.length} institutions</span>
      <h2 className="text-3xl font-extrabold mb-2">Browse public universities</h2>
      <p className="text-muted mb-6 max-w-2xl">Search or filter across every country in the database. Tier reflects general admissions competitiveness for international applicants.</p>

      <div className="flex flex-wrap gap-2.5 mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by university, city, or field..."
          className="flex-1 min-w-[220px] px-4 py-2.5 rounded-xl border-[1.5px] border-borderstrong focus:outline-none focus:ring-4 focus:ring-primary-light focus:border-primary" />
        <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border-[1.5px] border-borderstrong">
          <option value="">All countries</option>
          {countries.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
        <select value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border-[1.5px] border-borderstrong">
          <option value="">All fields</option>
          {Object.entries(FIELD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border-[1.5px] border-borderstrong">
          <option value="">All tiers</option>
          <option value="1">Tier 1 — Highly competitive</option>
          <option value="2">Tier 2 — Competitive</option>
          <option value="3">Tier 3 — Moderate entry</option>
        </select>
      </div>

      <div className="text-[13px] text-muted2 font-semibold mb-3">{filtered.length} universities</div>

      {loading ? (
        <div className="text-center text-muted py-16">Loading…</div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((u) => <UniversityRow key={u.id} uni={u} isFavorited={favIds.has(u.id)} />)}
          {filtered.length === 0 && <div className="text-center text-muted py-16">No universities matched your filters.</div>}
        </div>
      )}
    </div>
  );
}
