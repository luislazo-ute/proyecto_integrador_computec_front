import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';

type Conductor = {
  id_conductor: string;
  numero?: number | null;
  nombre: string;
  cedula: string;
  licencia: string;
  telefono: string;
  estado: boolean;
  createdAt?: string;
  updatedAt?: string;
};

function formatCon(numero?: number | null) {
  if (!numero || numero <= 0) return null;
  return `CON-${String(numero).padStart(3, '0')}`;
}

export default function ConductorList() {
  const [items, setItems] = useState<Conductor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<Conductor[]>('/conductor');
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'No se pudo cargar conductores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (id: string) => {
    if (!confirm('¿Eliminar conductor?')) return;
    try {
      await api.delete(`/conductor/${id}`);
      await load();
    } catch (e: any) {
      alert(e?.response?.data?.message || 'No se pudo eliminar');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Conductores</h5>
          <Link className="btn btn-primary" to="/admin/conductores/nuevo">
            <i className="bi bi-plus-lg me-2" /> Nuevo
          </Link>
        </div>

        {error && <Alert kind="danger">{error}</Alert>}

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Cédula</th>
                <th>Licencia</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id_conductor}>
                  <td>{formatCon(c.numero) ?? c.id_conductor}</td>
                  <td>{c.nombre}</td>
                  <td>{c.cedula}</td>
                  <td>{c.licencia}</td>
                  <td>{c.telefono}</td>
                  <td>
                    <span className={`badge ${c.estado ? 'text-bg-success' : 'text-bg-secondary'}`}>
                      {c.estado ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </td>
                  <td className="text-end">
                    <Link className="btn btn-sm btn-outline-secondary me-2" to={`/admin/conductores/${c.id_conductor}`}>
                      Editar
                    </Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(c.id_conductor)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-body-secondary py-4">
                    No hay conductores
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
