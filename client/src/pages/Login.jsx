import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(""); setLoading(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-20">
      <h2 className="text-2xl font-extrabold mb-1">Welcome back</h2>
      <p className="text-muted text-sm mb-7">Sign in to save favorites, track applications, and get personalized matches.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-bold mb-1.5">Email</label>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-[13px] font-bold mb-1.5">Password</label>
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </div>
        {error && <p className="text-red text-xs">{error}</p>}
        <button disabled={loading} className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="h-px bg-border flex-1" /><span className="text-xs text-muted2">or</span><div className="h-px bg-border flex-1" />
      </div>

      <button onClick={handleGoogle} disabled={loading} className="w-full border-[1.5px] border-borderstrong font-bold py-3 rounded-xl hover:border-primary">
        Continue with Google
      </button>

      <p className="text-sm text-muted mt-6 text-center">
        New here? <Link to="/register" className="text-primary font-semibold">Create an account</Link>
      </p>
    </div>
  );
}

export function friendlyAuthError(err) {
  const code = err?.code || "";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) return "Incorrect email or password.";
  if (code.includes("email-already-in-use")) return "An account with this email already exists — try signing in instead.";
  if (code.includes("weak-password")) return "Password should be at least 6 characters.";
  if (code.includes("popup-closed-by-user")) return "Sign-in was cancelled.";
  return "Something went wrong. Please try again.";
}
