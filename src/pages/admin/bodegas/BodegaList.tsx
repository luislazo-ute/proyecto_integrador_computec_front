import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';

type Bodega = {
  id_bodega: string;
  numero?: number; // ✅ NUEVO (viene del backend)
  nombre: string;
  ubicacion: string;
  responsable?: string | null;
  responsable_nombre?: string;   // si tu backend ya lo devuelve (opcional)
  responsable_username?: string; // si tu backend ya lo devuelve (opcional)
};

const codigoBodega = (n?: number) => `BD-${String(n ?? 0).padStart(3, '0')}`;

function errorToText(e: any): string {
  const data = e?.response?.data;
  if (!data) return e?.message || 'Error';
  if (typeof data === 'string') return data;
  if (Array.isArray(data?.message)) return data.message.join(' | ');
  if (typeof data?.message === 'string') return data.message;
  if (data?.message && typeof data?.message === 'object') {
    const inner = (data.message as any).message;
    if (Array.isArray(inner)) return inner.join(' | ');
    if (typeof inner === 'string') return inner;
  }
  if (typeof data?.error === 'string') return data.error;
  try {
    return JSON.stringify(data);
  } catch {
    return 'Error';
  }
}

export default function BodegaList() {
  const { role } = useAuth();
  const [items, setItems] = useState<Bodega[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const isAdmin = String(role ?? '').toUpperCase() === 'ADMIN';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get<Bodega[]>('/bodega');
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(errorToText(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (id: string) => {
    if (!isAdmin) return;
    if (!confirm('¿Eliminar bodega?')) return;
    try {
      await api.delete(`/bodega/${id}`);
      await load();
    } catch (e: any) {
      alert(errorToText(e));
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Bodegas</h5>
          {isAdmin && (
            <Link className="btn btn-primary" to="/admin/bodegas/nuevo">
              <i className="bi bi-plus-lg me-2" /> Nuevo
            </Link>
          )}
        </div>

        {error && <Alert kind="danger">{error}</Alert>}

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th style={{ width: 140 }}>#</th>
                <th>Nombre</th>
                <th>Ubicación</th>
                <th>Responsable</th>
                <th className="text-end" style={{ width: 190 }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => (
                <tr key={b.id_bodega}>
                  {/* ✅ aquí ya no mostramos UUID, sino BD-00X */}
                  <td className="text-body-secondary">{codigoBodega(b.numero)}</td>

                  <td>{b.nombre}</td>
                  <td>{b.ubicacion}</td>

                  <td>
                    {/* si tu backend ya manda nombre/username del responsable */}
                    {b.responsable_nombre
                      ? `${b.responsable_nombre}${b.responsable_username ? ` (${b.responsable_username})` : ''}`
                      : b.responsable || '-'}
                  </td>

                  <td className="text-end">
                    {isAdmin ? (
                      <>
                        <Link className="btn btn-sm btn-outline-secondary me-2" to={`/admin/bodegas/${b.id_bodega}`}>
                          Editar
                        </Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(b.id_bodega)}>
                          Eliminar
                        </button>
                      </>
                    ) : (
                      <span className="text-body-secondary">Solo lectura</span>
                    )}
                  </td>
                </tr>
              ))}

              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-body-secondary py-4">
                    No hay bodegas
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
