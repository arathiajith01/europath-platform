import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCountries, fetchUniversities, fetchPanScholarships } from "../api/data";

export default function Home() {
  const [stats, setStats] = useState({ countries: 29, universities: 206, scholarships: 64 });
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([fetchCountries(), fetchUniversities(), fetchPanScholarships()]).then(
      ([countries, unis, pan]) => {
        const schCount = countries.reduce((s, c) => s + (c.scholarships?.length || 0), 0) + pan.length;
        setStats({ countries: countries.length, universities: unis.length, scholarships: schCount });
      }
    ).catch(() => {}); // fine to keep default stats if not seeded yet
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/countries?q=${encodeURIComponent(search)}`);
  }

  return (
    <section className="relative overflow-hidden py-16 lg:py-24">
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-48 -left-36 w-[420px] h-[420px] rounded-full bg-green/10 blur-3xl" />
      <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
        <div>
          <span className="inline-flex items-center gap-2 bg-primary-light text-primary-dark px-4 py-1.5 rounded-full text-xs font-bold mb-6">
            ✦ {stats.countries} countries · {stats.universities} public universities
          </span>
          <h2 className="text-4xl lg:text-5xl font-extrabold leading-[1.05] mb-5">
            Find your <span className="text-primary">European university</span>, without the guesswork.
          </h2>
          <p className="text-[17px] text-muted max-w-md mb-8 leading-relaxed">
            Compare tuition, visas and scholarships across every European public university system —
            then use Match Finder to see which ones actually fit your profile.
          </p>
          <form onSubmit={handleSearch} className="flex gap-2.5 max-w-lg mb-4 flex-wrap">
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a country, city, or university..."
              className="flex-1 min-w-[220px] px-4 py-3.5 rounded-xl border-[1.5px] border-borderstrong focus:outline-none focus:ring-4 focus:ring-primary-light focus:border-primary"
            />
            <button type="submit" className="bg-primary text-white font-bold px-6 py-3.5 rounded-xl hover:bg-primary-dark">Search</button>
          </form>
          <button onClick={() => navigate("/match")} className="border-[1.5px] border-borderstrong font-bold px-5 py-3 rounded-xl hover:border-primary hover:text-primary">
            Find my matches →
          </button>
          <div className="flex gap-8 mt-9 flex-wrap">
            <Stat value={stats.countries} label="Countries" />
            <Stat value={stats.universities} label="Universities" />
            <Stat value={stats.scholarships} label="Scholarships" />
          </div>
        </div>

        <div className="bg-white border border-border rounded-2xl shadow-lg2 overflow-hidden rotate-1">
          <div className="bg-bgsoft border-b border-border px-4 py-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-green inline-block" />
            <span className="ml-2.5 bg-white border border-border rounded-md px-3 py-1 text-[11.5px] text-muted flex-1">europath.app/match-finder</span>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-3 gap-2.5 mb-4">
              <MockStat v={stats.countries} k="COUNTRIES" />
              <MockStat v={stats.universities} k="UNIVERSITIES" />
              <MockStat v={stats.scholarships} k="SCHOLARSHIPS" />
            </div>
            <div className="flex flex-col gap-2">
              <MockRow flag="🇩🇪" pct={92} />
              <MockRow flag="🇳🇱" pct={81} />
              <MockRow flag="🇫🇮" pct={74} />
              <MockRow flag="🇵🇱" pct={69} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div>
      <b className="block text-2xl font-extrabold text-ink">{value}</b>
      <span className="text-xs text-muted2 font-semibold">{label}</span>
    </div>
  );
}
function MockStat({ v, k }) {
  return (
    <div className="bg-bgsoft rounded-xl p-3.5 text-center">
      <div className="text-xl font-extrabold text-primary">{v}</div>
      <div className="text-[10.5px] text-muted2 font-semibold mt-0.5">{k}</div>
    </div>
  );
}
function MockRow({ flag, pct }) {
  return (
    <div className="flex items-center gap-2.5 bg-bgsoft rounded-lg px-3 py-2.5">
      <span className="text-lg">{flag}</span>
      <span className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <span className="block h-full bg-green rounded-full" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-xs font-bold w-9 text-right">{pct}%</span>
    </div>
  );
}
