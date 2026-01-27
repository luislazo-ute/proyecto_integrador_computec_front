import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="container py-5">
      <h1 className="h3 fw-semibold">403 - Sin permisos</h1>
      <p className="text-body-secondary">No tienes acceso a esta sección con tu rol actual.</p>
      <Link to="/admin" className="btn btn-outline-primary">Volver al Dashboard</Link>
    </div>
  );
}
