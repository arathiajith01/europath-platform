import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCountries, fetchPanScholarships } from "../api/data";

export default function Scholarships() {
  const [pan, setPan] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchPanScholarships(), fetchCountries()]).then(([p, c]) => {
      setPan(p); setCountries(c); setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-center text-muted py-24">Loading…</div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Funding</span>
      <h2 className="text-3xl font-extrabold mb-2">Scholarships worth knowing about</h2>
      <p className="text-muted mb-8 max-w-2xl">Pan-European options first, then the flagship scholarships for each of the 29 countries. Open a country page for full eligibility notes.</p>

      <h3 className="font-bold text-lg mb-4">Pan-European (apply regardless of country)</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5 mb-10">
        {pan.map((s) => (
          <div key={s.id} className="bg-white border border-border rounded-2xl p-4.5 shadow-xs">
            <span className="text-[11px] text-primary uppercase tracking-wide font-bold">{s.region}</span>
            <h4 className="font-bold text-[15px] mt-2 mb-1">{s.name}</h4>
            <span className="text-green text-[13px] font-bold block mb-1.5">{s.amount}</span>
            <p className="text-[13.5px] text-muted m-0">{s.notes}</p>
          </div>
        ))}
      </div>

      <h3 className="font-bold text-lg mb-4">Country scholarships</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
        {countries.map((c) => {
          const top = c.scholarships[0];
          return (
            <Link to={`/countries/${c.code}`} key={c.code} className="bg-white border border-border rounded-2xl p-4.5 shadow-xs hover:shadow-md2 hover:border-primary transition block">
              <span className="text-[11px] text-primary uppercase tracking-wide font-bold">{c.flag} {c.name}</span>
              <h4 className="font-bold text-[15px] mt-2 mb-1">{top.name}</h4>
              <span className="text-green text-[13px] font-bold block mb-1.5">{top.amount}</span>
              <p className="text-[13.5px] text-muted m-0">{top.notes}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
