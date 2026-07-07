import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import ConfigError from "./ConfigError";
import { isFirebaseConfigured, missingFirebaseKeys } from "./api/firebase";
import "./styles/index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

if (!isFirebaseConfigured) {
  // Render a clear, actionable screen instead of a blank page or a raw console error.
  root.render(<ConfigError missingKeys={missingFirebaseKeys} />);
} else {
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>
  );
}
