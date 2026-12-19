import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./App.css";
import { ErrorBoundary } from "react-error-boundary";
import ErrorScreen from "./ui/ErrorScreen.jsx";

const root = createRoot(document.getElementById("root"));

function showFatal(error) {
  root.render(
    <main className="login-page">
      <div className="login-card">
        <h1>Le portail n'a pas pu démarrer</h1>
        <pre className="error-details">{String(error?.stack || error)}</pre>
      </div>
    </main>
  );
}

// App est chargé après coup pour pouvoir afficher aussi les erreurs de démarrage
// (par exemple des variables Supabase manquantes).
import("./App.jsx")
  .then(({ default: App }) => {
    root.render(
      <StrictMode>
        <ErrorBoundary FallbackComponent={ErrorScreen}
          onError={(error, info) => console.error("Erreur du portail :", error, info.componentStack)}>
          <App />
        </ErrorBoundary>
      </StrictMode>
    );
  })
  .catch(showFatal);
