import { useAuth } from '../../context/AuthContext';

export default function Dashboard() {
  const { role } = useAuth();

  return (
    <div>
      <h1 className="h4 fw-semibold">Dashboard</h1>
      <p className="text-body-secondary">
        Bienvenido. Tu rol actual es <strong>{role}</strong>.
      </p>
      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title"><i className="bi bi-box-seam me-2" />Inventario</h5>
              <p className="text-body-secondary mb-0">Categorías y Productos con CRUD y validaciones básicas.</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title"><i className="bi bi-truck me-2" />Logística</h5>
              <p className="text-body-secondary mb-0">Módulo Transportes (placa, tipo, capacidad, estado).</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title"><i className="bi bi-shield-lock me-2" />Acceso por rol</h5>
              <p className="text-body-secondary mb-0">Se ocultan opciones y se bloquean acciones según permisos.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
