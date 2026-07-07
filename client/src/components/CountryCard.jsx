import { Link } from "react-router-dom";

export default function CountryCard({ country, universityCount }) {
  return (
    <Link
      to={`/countries/${country.code}`}
      className="block bg-white border border-border rounded-2xl shadow-xs hover:shadow-md2 hover:border-primary transition overflow-hidden"
    >
      <div className="p-4 pb-2 flex justify-between items-start">
        <span className="text-2xl">{country.flag}</span>
        <span className="text-[10.5px] bg-bgsoft text-muted px-2 py-1 rounded-md font-bold">{country.code}</span>
      </div>
      <h4 className="text-[15.5px] font-bold text-ink px-4 mt-0.5">{country.name}</h4>
      <div className="text-[10.5px] text-muted2 uppercase tracking-wide px-4 font-semibold">{country.region}</div>
      <p className="text-[13px] text-muted px-4 pb-4 pt-2 leading-relaxed">{country.hook}</p>
      <div className="border-t border-border px-4 py-2.5 flex justify-between text-[11.5px] text-muted2 bg-bgsoft font-semibold">
        <span>{universityCount ?? "…"} universities</span>
        <span>{country.scholarships?.length ?? 0} scholarships</span>
      </div>
    </Link>
  );
}
