// Écran affiché à la place d'une page blanche quand un composant plante
// (utilisé comme `FallbackComponent` de react-error-boundary).
export default function ErrorScreen({ error }) {
  return (
    <main className="login-page">
      <div className="login-card">
        <p className="login-brand">N7 Consulting</p>
        <h1>Une erreur est survenue</h1>
        <p className="page-intro">Copiez le message ci-dessous et envoyez-le à l'équipe DSI.</p>
        <pre className="error-details">{String(error?.stack || error)}</pre>
        <button type="button" className="primary-button" onClick={() => window.location.reload()}>
          Recharger la page
        </button>
      </div>
    </main>
  );
}
