import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5">
      <h1 className="h3 fw-semibold">404 - Página no encontrada</h1>
      <p className="text-body-secondary">Revisa la URL.</p>
      <Link to="/" className="btn btn-outline-primary">Ir al Home</Link>
    </div>
  );
}
