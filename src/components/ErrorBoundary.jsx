import { Component } from "react";

// Affiche l'erreur au lieu d'une page blanche si un composant plante.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Erreur du portail :", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="login-page">
        <div className="login-card">
          <p className="login-brand">N7 Consulting</p>
          <h1>Une erreur est survenue</h1>
          <p className="page-intro">Copiez le message ci-dessous et envoyez-le à l'équipe DSI.</p>
          <pre className="error-details">{String(this.state.error?.stack || this.state.error)}</pre>
          <button type="button" className="primary-button" onClick={() => window.location.reload()}>
            Recharger la page
          </button>
        </div>
      </main>
    );
  }
}
