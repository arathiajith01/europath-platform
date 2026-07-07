import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCountry, fetchUniversitiesByCountry, FIELD_LABELS } from "../api/data";

export default function CountryDetail() {
  const { code } = useParams();
  const [country, setCountry] = useState(null);
  const [unis, setUnis] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchCountry(code), fetchUniversitiesByCountry(code)]).then(([c, u]) => {
      setCountry(c); setUnis(u); setLoading(false);
    });
  }, [code]);

  if (loading) return <div className="max-w-4xl mx-auto px-6 py-16 text-center text-muted">Loading…</div>;
  if (!country) return (
    <div className="max-w-4xl mx-auto px-6 py-16 text-center text-muted">
      Country not found. <Link to="/countries" className="text-primary font-semibold">Back to Countries</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="bg-bgsoft border border-border rounded-2xl p-8 mb-6">
        <div className="text-4xl">{country.flag}</div>
        <h2 className="text-2xl font-extrabold mt-2">{country.name}</h2>
        <p className="text-muted text-sm max-w-xl">{country.hook}</p>
        <span className="inline-block mt-3 text-xs bg-primary-light text-primary-dark font-semibold px-3 py-1.5 rounded-lg">
          Intakes: {country.intakes}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mb-8">
        <Fact label="Tuition (non-EU, public universities)" value={country.tuition} full />
        <Fact label="Living costs" value={country.living} />
        <Fact label="Language of instruction" value={country.language} />
        <Fact label="Visa type" value={country.visa.type} />
        <Fact label="Financial proof required" value={country.visa.financialProof} />
        <Fact label="Typical visa timeline" value={country.visa.timeline} />
        <Fact label="Work rights while studying" value={country.visa.workRights} />
        <Fact label="Post-study work option" value={country.visa.postStudy} full />
      </div>

      <h3 className="text-lg font-bold mt-8 mb-3 pt-6 border-t border-border">Visa application steps</h3>
      <ol className="space-y-2">
        {country.visa.steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>

      <h3 className="text-lg font-bold mt-8 mb-3 pt-6 border-t border-border">Scholarships</h3>
      <div className="space-y-3">
        {country.scholarships.map((s, i) => (
          <div key={i} className="bg-bgsoft border border-border rounded-xl p-4">
            <div className="font-bold text-sm">{s.name}</div>
            <div className="text-green text-xs font-bold my-1">{s.amount}</div>
            <div className="text-muted text-[13px]">{s.notes}</div>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold mt-8 mb-3 pt-6 border-t border-border">Public universities ({unis.length})</h3>
      <div className="space-y-2.5">
        {unis.map((u) => (
          <div key={u.id} className="bg-bgsoft border border-border rounded-xl p-4 flex justify-between gap-3 flex-wrap items-center">
            <div className="flex gap-3 items-start">
              <span className="text-white text-[10px] font-extrabold rounded-md px-2 py-1 bg-muted2 h-fit">T{u.tier}</span>
              <div>
                <div className="font-bold text-sm">{u.name}</div>
                <div className="text-xs text-muted2">{u.city} · {u.tags.map((t) => FIELD_LABELS[t]).join(", ")}</div>
                <div className="text-[13px] text-muted mt-0.5 max-w-md">{u.notes}</div>
              </div>
            </div>
            <a href={u.url || `https://www.google.com/search?q=${encodeURIComponent(u.name + " official website")}`}
              target="_blank" rel="noopener noreferrer"
              className="text-xs font-bold text-primary border border-primary rounded-full px-3 py-1.5 hover:bg-primary hover:text-white transition whitespace-nowrap">
              {u.url ? "Official site ↗" : "Search ↗"}
            </a>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold mt-8 mb-3 pt-6 border-t border-border">Official sources</h3>
      <div className="flex gap-2.5 flex-wrap">
        {country.officialLinks.map((l, i) => (
          <a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
            className="text-[13px] bg-white border border-borderstrong px-3.5 py-2 rounded-full font-semibold hover:border-primary hover:text-primary">
            {l.label} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

function Fact({ label, value, full }) {
  return (
    <div className={`bg-bgsoft border border-border rounded-xl p-4 ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-[10.5px] uppercase tracking-wide text-muted2 font-bold block mb-1.5">{label}</span>
      <div className="text-sm">{value}</div>
    </div>
  );
}
