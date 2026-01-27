import { NavLink, Outlet } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { toggleTheme, getTheme } from '../styles/theme';
import { canSee } from '../auth/permissions';
import { can } from '../types';

export default function AdminLayout() {
  const { username, role, logout } = useAuth();
  const [logoSrc, setLogoSrc] = useState<string>('/assets/logo.png');
  const fallbackLogoSrc = useMemo(() => '/assets/logo.svg', []);
  const [theme, setTheme] = useState(() => getTheme());

  return (
    <div className="min-vh-100 d-flex">
      <aside className="border-end bg-body-tertiary" style={{ width: 280 }}>
        <div className="p-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <img
              src={logoSrc}
              alt="Computec"
              width={44}
              height={44}
              className="computec-logo"
              onError={() => setLogoSrc(fallbackLogoSrc)}
            />

            <div>
              <div className="fw-semibold">Panel COMPUTEC</div>
              <small className="text-body-secondary">
                {username} • {role ?? '—'}
              </small>
            </div>
          </div>
        </div>

        <div className="p-2">
          <nav className="nav flex-column">
            {/* ===================== INVENTARIO (ADMIN + BODEGA) ===================== */}
            {(canSee(role, 'BODEGA') ||
              canSee(role, 'CATEGORIA') ||
              canSee(role, 'PRODUCTO') ||
              canSee(role, 'MOVIMIENTO') ||
              canSee(role, 'KARDEX')) && (
              <div className="mt-3">
                <div className="text-uppercase small text-body-secondary px-3 mb-1">Inventario</div>

                {canSee(role, 'BODEGA') && (
                  <NavLink className="nav-link" to="/admin/bodegas">
                    <i className="bi bi-building me-2" /> Bodegas
                  </NavLink>
                )}

                {canSee(role, 'CATEGORIA') && (
                  <NavLink className="nav-link" to="/admin/categorias">
                    <i className="bi bi-tags me-2" /> Categorías
                  </NavLink>
                )}

                {canSee(role, 'PRODUCTO') && (
                  <NavLink className="nav-link" to="/admin/productos">
                    <i className="bi bi-box-seam me-2" /> Productos
                  </NavLink>
                )}

                {canSee(role, 'MOVIMIENTO') && (
                  <NavLink className="nav-link" to="/admin/movimientos">
                    <i className="bi bi-arrow-left-right me-2" /> Mov. Inventario
                  </NavLink>
                )}

                {canSee(role, 'KARDEX') && (
                  <NavLink className="nav-link" to="/admin/kardex">
                    <i className="bi bi-journal-text me-2" /> Kardex
                  </NavLink>
                )}

                {(can(role, 'stock:read:all') || can(role, 'stock:read:own')) && (
                  <NavLink className="nav-link" to="/admin/stock-bodega">
                    <i className="bi bi-boxes me-2" /> Stock por Bodega
                  </NavLink>
                )}
              </div>
            )}

            {/* ===================== LOGÍSTICA (ADMIN + LOGISTICA) ===================== */}
            {(canSee(role, 'TRANSPORTE') ||
              canSee(role, 'CONDUCTOR') ||
              canSee(role, 'RUTA_ENTREGA') ||
              canSee(role, 'GUIA_REMISION')) && (
              <div className="mt-3">
                <div className="text-uppercase small text-body-secondary px-3 mb-1">Logística</div>

                {canSee(role, 'TRANSPORTE') && (
                  <NavLink className="nav-link" to="/admin/transportes">
                    <i className="bi bi-truck me-2" /> Transportes
                  </NavLink>
                )}

                {canSee(role, 'CONDUCTOR') && (
                  <NavLink className="nav-link" to="/admin/conductores">
                    <i className="bi bi-person-badge me-2" /> Conductores
                  </NavLink>
                )}

                {canSee(role, 'RUTA_ENTREGA') && (
                  <NavLink className="nav-link" to="/admin/rutas">
                    <i className="bi bi-signpost-2 me-2" /> Rutas Entrega
                  </NavLink>
                )}

                {canSee(role, 'GUIA_REMISION') && (
                  <NavLink className="nav-link" to="/admin/guias">
                    <i className="bi bi-receipt me-2" /> Guías Remisión
                  </NavLink>
                )}
              </div>
            )}

            {/* ===================== SISTEMA (SOLO ADMIN) ===================== */}
            {(canSee(role, 'USUARIO') || canSee(role, 'ROL')) && (
              <div className="mt-3">
                <div className="text-uppercase small text-body-secondary px-3 mb-1">Sistema</div>

                {canSee(role, 'USUARIO') && (
                  <NavLink className="nav-link" to="/admin/usuarios">
                    <i className="bi bi-people me-2" /> Usuarios
                  </NavLink>
                )}

                {canSee(role, 'ROL') && (
                  <NavLink className="nav-link" to="/admin/roles">
                    <i className="bi bi-shield-lock me-2" /> Roles
                  </NavLink>
                )}
              </div>
            )}

            {/* ===================== AJUSTES / LOGOUT ===================== */}
            <div className="mt-3">
              <div className="text-uppercase small text-body-secondary px-3 mb-1">Preferencias</div>

              <NavLink className="nav-link" to="/">
                <i className="bi bi-house me-2" /> Ir al Home
              </NavLink>

              <button
                type="button"
                className="nav-link btn btn-link text-start"
                onClick={() => setTheme(toggleTheme())}
              >
                <i className={`bi ${theme === 'dark' ? 'bi-moon-stars' : 'bi-sun'} me-2`} />
                Cambiar tema
              </button>

              <button type="button" className="nav-link btn btn-link text-start text-danger" onClick={logout}>
                <i className="bi bi-box-arrow-right me-2" /> Logout
              </button>
            </div>
          </nav>
        </div>
      </aside>

      <div className="flex-grow-1">
        <header className="border-bottom">
          <div className="container-fluid py-3 d-flex justify-content-between align-items-center">
            <div className="fw-semibold">COMPUTEC</div>
            <small className="text-body-secondary">Inventario y Logística</small>
          </div>
        </header>

        <main className="container-fluid p-3">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
