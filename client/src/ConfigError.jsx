export default function ConfigError({ missingKeys }) {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#F7F7FB", fontFamily: "Inter, sans-serif", padding: 24,
    }}>
      <div style={{
        maxWidth: 560, background: "#fff", border: "1px solid #E7E7EE", borderRadius: 20,
        padding: 32, boxShadow: "0 8px 24px rgba(20,20,43,0.10)",
      }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>⚙️</div>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px", color: "#1A1B25" }}>
          EuroPath isn't configured yet
        </h1>
        <p style={{ color: "#5F6368", fontSize: 14.5, lineHeight: 1.6, margin: "0 0 16px" }}>
          The app loaded, but it can't connect to Firebase because these environment
          variables are missing or empty:
        </p>
        <ul style={{ background: "#F7F7FB", border: "1px solid #E7E7EE", borderRadius: 12, padding: "12px 16px", margin: "0 0 16px", fontSize: 13, color: "#1A1B25" }}>
          {missingKeys.map((k) => <li key={k} style={{ fontFamily: "monospace" }}>{k}</li>)}
        </ul>
        <p style={{ color: "#5F6368", fontSize: 14.5, lineHeight: 1.6, margin: "0 0 8px" }}>
          <strong>If you're deploying on Netlify:</strong> Site settings → Environment
          variables → add each <code>VITE_FIREBASE_*</code> value from your Firebase
          project, then trigger a new deploy (env vars only take effect on the next build).
        </p>
        <p style={{ color: "#5F6368", fontSize: 14.5, lineHeight: 1.6, margin: 0 }}>
          <strong>If you're running locally:</strong> copy <code>client/.env.example</code>
          to <code>client/.env</code> and fill in your Firebase web app config.
        </p>
      </div>
    </div>
  );
}
