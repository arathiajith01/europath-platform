import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // In production, send this to an error-tracking service (Sentry, LogRocket, etc.)
    console.error("EuroPath crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto px-6 py-28 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-extrabold mb-2">Something went wrong</h2>
          <p className="text-muted mb-6">We hit an unexpected error. Try refreshing the page — if it keeps happening, let us know.</p>
          <button onClick={() => window.location.reload()} className="bg-primary text-white font-bold px-6 py-3 rounded-xl">
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
