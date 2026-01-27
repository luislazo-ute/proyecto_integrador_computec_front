import { Link, Outlet } from 'react-router-dom';
import { getTheme, toggleTheme } from '../styles/theme';
import { useMemo, useState } from 'react';

export default function AuthLayout() {
  const [logoSrc, setLogoSrc] = useState<string>('/assets/logo.png');
  const [theme, setTheme] = useState(() => getTheme());

  const fallbackLogoSrc = useMemo(() => '/assets/logo.svg', []);

  return (
    <div className="auth-shell">
      <div className="auth-topbar">
        <div className="container d-flex align-items-center justify-content-between">
          <Link className="auth-brand" to="/" aria-label="Ir al inicio">
            <img
              src={logoSrc}
              alt="Computec"
              width={56}
              height={56}
              className="computec-logo"
              onError={() => setLogoSrc(fallbackLogoSrc)}
            />
            <span className="fw-semibold text-body">COMPUTEC</span>
          </Link>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setTheme(toggleTheme())}
            title="Cambiar tema"
          >
            <i className={`bi ${theme === 'dark' ? 'bi-moon-stars' : 'bi-sun'}`} />
          </button>
        </div>
      </div>

      <main className="flex-grow-1 d-flex align-items-center">
        <Outlet />
      </main>

      <footer className="py-4">
        <div className="container text-center">
          <small className="text-body-secondary">© {new Date().getFullYear()} COMPUTEC - Inventario y Logística</small>
        </div>
      </footer>
    </div>
  );
}
