import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-ink text-[#9B9EAE] py-11 mt-8 text-[13px]">
      <div className="max-w-6xl mx-auto px-6 flex justify-between gap-6 flex-wrap">
        <div>
          <strong className="text-white">EuroPath</strong>
          <p className="max-w-md mt-2 leading-relaxed">
            An independent research aid for Indian students exploring public universities in Europe.
            Not affiliated with any government, embassy, or university. The Match Finder produces estimates, not admissions decisions.
          </p>
        </div>
        <div>
          <p>Questions about a listing? <Link to="/consult" className="text-[#E4E4EC] font-semibold">Get Consulting</Link></p>
        </div>
      </div>
    </footer>
  );
}
