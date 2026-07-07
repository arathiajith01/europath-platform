import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { toggleFavorite } from "../api/user";

const TIER_COLOR = { 1: "bg-primary", 2: "bg-green", 3: "bg-muted2" };

export default function UniversityRow({ uni, isFavorited: initialFav = false }) {
  const { user } = useAuth();
  const [fav, setFav] = useState(initialFav);
  const [busy, setBusy] = useState(false);

  async function handleFavorite() {
    if (!user) { alert("Sign in to save favorites."); return; }
    setBusy(true);
    try {
      await toggleFavorite(user.uid, uni, fav);
      setFav(!fav);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white border border-border rounded-xl p-4 flex items-center gap-4 hover:shadow-sm2 transition flex-wrap">
      <span className={`text-white text-[10px] font-extrabold rounded-md px-2 py-1 ${TIER_COLOR[uni.tier]}`}>T{uni.tier}</span>
      <div className="flex-1 min-w-[180px]">
        <div className="font-bold text-ink text-[14.5px]">{uni.name}</div>
        <div className="text-[13px] text-muted2">{uni.countryFlag} {uni.countryName} — {uni.city}</div>
      </div>
      <div className="text-[13px] text-muted flex-[2] min-w-[220px]">{uni.notes}</div>
      <div className="flex items-center gap-3">
        <button
          onClick={handleFavorite}
          disabled={busy}
          title={fav ? "Remove from favorites" : "Save to favorites"}
          className={`text-lg ${fav ? "text-red" : "text-muted2"}`}
        >{fav ? "♥" : "♡"}</button>
        <a
          href={uni.url || `https://www.google.com/search?q=${encodeURIComponent(uni.name + " official website")}`}
          target="_blank" rel="noopener noreferrer"
          className="text-[12.5px] font-bold text-primary border border-primary rounded-full px-3 py-1.5 whitespace-nowrap hover:bg-primary hover:text-white transition"
        >{uni.url ? "Visit site ↗" : "Search ↗"}</a>
      </div>
    </div>
  );
}
