import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="container py-5">
      <section className="public-hero">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="public-hero-kicker mb-3">
              <i className="bi bi-info-circle" /> Sobre la aplicación
            </div>

            <h1 className="public-hero-title display-5 mb-3">Inventario y Logística – Computec</h1>
            <p className="public-hero-subtitle fs-5 mb-4">
              Frontend en React (TSX) que consume una API REST en NestJS: autenticación JWT, rutas protegidas y control de acceso por roles.
            </p>

            <div className="public-hero-cta d-flex gap-2 flex-wrap">
              <Link className="btn btn-light" to="/login">
                Acceder al sistema
              </Link>
              <Link className="btn btn-outline-light" to="/">
                Volver al home
              </Link>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="public-stat p-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="public-stat-label">Roles</div>
                  <div className="fw-semibold">Acceso por permisos</div>
                  <div className="text-body-secondary mt-1">
                    ADMIN · BODEGA · LOGISTICA
                  </div>
                </div>
                <div className="fs-3 text-primary">
                  <i className="bi bi-shield-lock" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="h4 fw-semibold mb-3">¿Qué incluye?</h2>
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">
                  <i className="bi bi-shield-lock me-2" /> Autenticación
                </h5>
                <p className="text-body-secondary mb-0">
                  Inicio de sesión con JWT y token Bearer en cada request.
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">
                  <i className="bi bi-diagram-3 me-2" /> Módulos
                </h5>
                <p className="text-body-secondary mb-0">
                  Inventario, logística (rutas/guías) y reportes operativos.
                </p>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">
                  <i className="bi bi-people me-2" /> Control por roles
                </h5>
                <p className="text-body-secondary mb-0">
                  Menú y acciones (crear/editar/eliminar) según permisos del rol.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="h4 fw-semibold mb-3">Roles (según tu backend)</h2>
        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <div className="module-card module-inventario">
              <div className="module-card-body">
                <div className="module-card-title h5 mb-2">ADMIN</div>
                <p className="mb-3" style={{ color: 'rgba(255, 255, 255, 0.82)' }}>
                  Acceso total (incluye eliminar) y administración general.
                </p>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="module-card module-logistica">
              <div className="module-card-body">
                <div className="module-card-title h5 mb-2">BODEGA</div>
                <p className="mb-3" style={{ color: 'rgba(255, 255, 255, 0.82)' }}>
                  Gestiona inventario (crear/editar) y consulta listados.
                </p>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="module-card module-reportes">
              <div className="module-card-body">
                <div className="module-card-title h5 mb-2">LOGISTICA</div>
                <p className="mb-3" style={{ color: 'rgba(255, 255, 255, 0.82)' }}>
                  Gestiona transportes, rutas y guías de remisión.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
