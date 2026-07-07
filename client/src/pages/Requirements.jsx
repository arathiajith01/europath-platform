import { useEffect, useState } from "react";
import { fetchChecklist } from "../api/data";

export default function Requirements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchChecklist().then((data) => { setItems(data); setLoading(false); }); }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-14">
      <span className="text-xs uppercase tracking-wide text-primary font-extrabold block mb-2">Checklist</span>
      <h2 className="text-3xl font-extrabold mb-2">What every application needs</h2>
      <p className="text-muted mb-8">These apply almost everywhere in Europe. Country-specific extras (like Germany's APS or France's Campus France registration) are listed on each country's page.</p>

      {loading ? (
        <div className="text-center text-muted py-16">Loading…</div>
      ) : (
        <ul className="space-y-2.5 list-none p-0">
          {items.map((item, i) => (
            <li key={i} className="bg-white border border-border rounded-xl p-4 flex gap-3 items-start text-[14.5px]">
              <span className="text-green font-bold">✓</span>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
