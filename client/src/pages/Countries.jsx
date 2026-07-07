import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import CountryCard from "../components/CountryCard";
import { fetchCountries } from "../api/data";

export default function Countries() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";

  useEffect(() => {
    fetchCountries().then((data) => { setCountries(data); setLoading(false); });
  }, []);

  const filtered = useMemo(() => {
    if (!q) return countries;
    const t = q.toLowerCase();
    return countries.filter((c) => c.name.toLowerCase().includes(t) || c.region.toLowerCase().includes(t));
  }, [countries, q]);

  const byRegion = useMemo(() => {
    const map = {};
    filtered.forEach((c) => { (map[c.region] ||= []).push(c); });
    return map;
  }, [filtered]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <div className="bg-amber-bg border border-amber rounded-2xl p-5 flex gap-3 text-sm text-[#7A5510] mb-8">
        <span>⚠️</span>
        <div><b className="text-[#5C3F0A]">Before you plan around any figure here:</b> tuition, visa deposit amounts, and scholarship terms change often. Always cross-check with the university and the relevant embassy/VFS page before paying any fee.</div>
      </div>

      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Destinations</span>
      <h2 className="text-3xl font-extrabold mb-2">Choose a country to explore</h2>
      <p className="text-muted mb-6 max-w-xl">Grouped by region — click any country for tuition, visa steps, scholarships, intakes and its universities.</p>

      <input
        value={q}
        onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})}
        placeholder="Filter by country or region..."
        className="w-full max-w-md mb-10 px-4 py-3 rounded-xl border-[1.5px] border-borderstrong focus:outline-none focus:ring-4 focus:ring-primary-light focus:border-primary"
      />

      {loading && <div className="text-muted text-center py-16">Loading countries…</div>}
      {!loading && Object.keys(byRegion).length === 0 && (
        <div className="text-muted text-center py-16">No countries matched "{q}".</div>
      )}
      {Object.entries(byRegion).map(([region, list]) => (
        <div key={region} className="mb-10">
          <h3 className="text-lg font-bold border-b border-border pb-3 mb-4">{region}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
            {list.map((c) => <CountryCard key={c.code} country={c} universityCount={undefined} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
