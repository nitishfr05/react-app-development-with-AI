import { useAuthViewModel } from './useAuthViewModel';
import './AuthView.css';

export function AuthView() {
  const {
    mode,
    displayName,
    setDisplayName,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    toggleMode,
    handleSubmit,
    handleDemoLogin,
  } = useAuthViewModel();

  const isRegister = mode === 'register';

  return (
    <section className="auth-page" aria-labelledby="auth-heading">
      <div className="auth-card">
        <p className="auth-card__eyebrow">ScreenVault Account</p>
        <h1 id="auth-heading" className="auth-card__title">
          {isRegister ? 'Create Account' : 'Sign In'}
        </h1>
        <p className="auth-card__subtitle">
          {isRegister
            ? 'Create a profile to save series, track watch progress, and write notes.'
            : 'Sign in to access your personal watchlist and viewing notes.'}
        </p>

        {error && (
          <div className="status-banner" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          {isRegister && (
            <label className="auth-field">
              <span>Display Name (optional)</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alex Mercer"
                autoComplete="name"
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />
          </label>

          <button type="submit" disabled={loading} className="btn btn-primary auth-submit-btn">
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={() => void handleDemoLogin()}
          disabled={loading}
          className="btn btn-secondary auth-demo-btn"
        >
          Continue with Demo Account
        </button>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" onClick={toggleMode} className="auth-switch__btn">
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </p>
      </div>
    </section>
  );
}
