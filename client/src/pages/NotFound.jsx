import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-6 py-28 text-center">
      <div className="text-5xl mb-4">🧭</div>
      <h2 className="text-2xl font-extrabold mb-2">Page not found</h2>
      <p className="text-muted mb-6">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="bg-primary text-white font-bold px-6 py-3 rounded-xl inline-block">Back to home</Link>
    </div>
  );
}
