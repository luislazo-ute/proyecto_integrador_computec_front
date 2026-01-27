import { Link, NavLink, Outlet } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTheme, toggleTheme } from '../styles/theme';

export default function PublicLayout() {
  const { token, role, logout } = useAuth();
  const [logoSrc, setLogoSrc] = useState<string>('/assets/logo.png');
  const [theme, setTheme] = useState(() => getTheme());

  const fallbackLogoSrc = useMemo(() => '/assets/logo.svg', []);

  const onToggleTheme = () => {
    setTheme(toggleTheme());
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom">
        <div className="container">
          <Link className="navbar-brand fw-semibold d-inline-flex align-items-center gap-2" to="/" aria-label="Computec">
            <img
              src={logoSrc}
              alt="Computec"
              width={52}
              height={52}
              className="computec-logo"
              onError={() => setLogoSrc(fallbackLogoSrc)}
            />
            <span>COMPUTEC</span>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarPublic"
            aria-controls="#navbarPublic"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="navbarPublic">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/">
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/sobre">
                  Sobre la aplicación
                </NavLink>
              </li>
            </ul>

            <div className="d-flex gap-2 align-items-center">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={onToggleTheme}
                title="Cambiar tema"
              >
                <i className={`bi ${theme === 'dark' ? 'bi-moon-stars' : 'bi-sun'}`} />
              </button>

              {!token ? (
                <Link className="btn btn-primary btn-sm" to="/login">
                  Iniciar sesión
                </Link>
              ) : (
                <>
                  <Link className="btn btn-outline-primary btn-sm" to="/admin">
                    Ir al Admin ({role})
                  </Link>
                  <button className="btn btn-outline-danger btn-sm" onClick={logout}>
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="border-top py-4 bg-body-tertiary">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <small className="text-body-secondary">© {new Date().getFullYear()} COMPUTEC - Inventario y Logística</small>
          <small className="text-body-secondary">React + Bootstrap 5 + NestJS</small>
        </div>
      </footer>
    </div>
  );
}
