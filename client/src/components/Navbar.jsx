import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { to: "/countries", label: "Countries" },
  { to: "/universities", label: "Universities" },
  { to: "/match", label: "Match Finder" },
  { to: "/scholarships", label: "Scholarships" },
  { to: "/requirements", label: "Requirements" },
];

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-extrabold text-sm">EP</div>
          <div>
            <h1 className="text-[18px] font-extrabold text-ink leading-none">EuroPath</h1>
            <span className="text-[10px] text-muted2 font-semibold">Study in Europe, from India</span>
          </div>
        </Link>

        <button className="lg:hidden w-9 h-9 rounded-lg border border-border bg-bgsoft" onClick={() => setOpen(!open)}>☰</button>

        <nav className={`${open ? "flex" : "hidden"} lg:flex absolute lg:static top-16 left-4 right-4 lg:top-auto bg-white lg:bg-bgsoft flex-col lg:flex-row gap-1 p-2 rounded-2xl lg:rounded-full border border-border shadow-lg2 lg:shadow-none`}>
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="px-4 py-2 rounded-full text-[13.5px] font-semibold text-muted hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              {isAdmin && <Link to="/admin" className="text-[13px] font-semibold text-primary">Admin</Link>}
              <Link to="/dashboard" className="text-[13px] font-semibold text-ink">Dashboard</Link>
              <button
                onClick={async () => { await logout(); navigate("/"); }}
                className="text-[13px] font-semibold text-muted hover:text-ink"
              >Log out</button>
            </>
          ) : (
            <Link to="/login" className="bg-primary text-white text-[13.5px] font-bold px-5 py-2.5 rounded-full hover:bg-primary-dark">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
