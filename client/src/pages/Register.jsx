import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError } from "./Login";

export default function Register() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await register(name, email, password);
      navigate("/dashboard", { replace: true });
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
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-20">
      <h2 className="text-2xl font-extrabold mb-1">Create your account</h2>
      <p className="text-muted text-sm mb-7">Save favorites, track applications, and get a personalized match score.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-bold mb-1.5">Full name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-[13px] font-bold mb-1.5">Email</label>
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-[13px] font-bold mb-1.5">Password</label>
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </div>
        {error && <p className="text-red text-xs">{error}</p>}
        <button disabled={loading} className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark disabled:opacity-60">
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="h-px bg-border flex-1" /><span className="text-xs text-muted2">or</span><div className="h-px bg-border flex-1" />
      </div>

      <button onClick={handleGoogle} disabled={loading} className="w-full border-[1.5px] border-borderstrong font-bold py-3 rounded-xl hover:border-primary">
        Continue with Google
      </button>

      <p className="text-sm text-muted mt-6 text-center">
        Already have an account? <Link to="/login" className="text-primary font-semibold">Sign in</Link>
      </p>
    </div>
  );
}
