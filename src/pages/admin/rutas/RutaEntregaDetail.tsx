import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';

type RutaEntrega = {
  id_ruta: string;
  nombre_ruta: string;
  fecha_programada: string;
  estado: string;
  detalles?: Array<{ id_detalle: number; direccion_entrega: string; destinatario: string; telefono: string; estado_entrega: string }>;
};

export default function RutaEntregaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState<RutaEntrega | null>(null);

  const [detalle, setDetalle] = useState({ direccion_entrega: '', destinatario: '', telefono: '' });

  const load = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const { data } = await api.get(`/ruta-entrega/${id}`);
      setRoute(data);
      setError(null);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'No se pudo cargar la ruta');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canAddDetalle = useMemo(() => {
    const st = route?.estado?.toUpperCase?.() || '';
    return st !== 'FINALIZADA';
  }, [route]);

  const addDetalle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await api.post('/ruta-entrega/detalle', {
        id_ruta: id,
        direccion_entrega: detalle.direccion_entrega,
        destinatario: detalle.destinatario,
        telefono: detalle.telefono,
      });
      setDetalle({ direccion_entrega: '', destinatario: '', telefono: '' });
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'No se pudo agregar el detalle');
    }
  };

  const changeState = async (action: 'confirmar' | 'finalizar') => {
    if (!id) return;
    try {
      await api.put(`/ruta-entrega/${id}/${action}`);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || `No se pudo ${action} la ruta`);
    }
  };

  if (loading) return <Loader />;

  if (!route) {
    return (
      <div>
        <Alert kind="danger">{error || 'Ruta no encontrada'}</Alert>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/rutas')}>Volver</button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-body">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div>
            <h5 className="card-title mb-1">Ruta: {route.nombre_ruta}</h5>
            <div className="text-body-secondary small">Fecha: {new Date(route.fecha_programada).toLocaleString()}</div>
            <div className="mt-1"><span className="badge text-bg-secondary">{route.estado}</span></div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/rutas')}>Volver</button>
            <button className="btn btn-outline-primary" onClick={() => changeState('confirmar')}>Confirmar</button>
            <button className="btn btn-outline-success" onClick={() => changeState('finalizar')}>Finalizar</button>
          </div>
        </div>

        {error && <div className="mt-3"><Alert kind="danger">{error}</Alert></div>}

        <hr />

        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <h6>Detalles</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Dirección</th>
                    <th>Destinatario</th>
                    <th>Teléfono</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {(route.detalles || []).map(d => (
                    <tr key={d.id_detalle}>
                      <td>{d.direccion_entrega}</td>
                      <td>{d.destinatario}</td>
                      <td>{d.telefono}</td>
                      <td><span className="badge text-bg-light">{d.estado_entrega}</span></td>
                    </tr>
                  ))}
                  {(route.detalles || []).length === 0 && (
                    <tr><td colSpan={4} className="text-body-secondary">Sin detalles aún</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <h6>Agregar detalle</h6>
            {!canAddDetalle && (
              <Alert kind="info">La ruta está finalizada, no se pueden agregar más detalles.</Alert>
            )}
            <form onSubmit={addDetalle}>
              <div className="mb-2">
                <label className="form-label">Dirección entrega</label>
                <input className="form-control" value={detalle.direccion_entrega} onChange={(e) => setDetalle(s => ({ ...s, direccion_entrega: e.target.value }))} required disabled={!canAddDetalle} />
              </div>
              <div className="mb-2">
                <label className="form-label">Destinatario</label>
                <input className="form-control" value={detalle.destinatario} onChange={(e) => setDetalle(s => ({ ...s, destinatario: e.target.value }))} required disabled={!canAddDetalle} />
              </div>
              <div className="mb-3">
                <label className="form-label">Teléfono</label>
                <input className="form-control" value={detalle.telefono} onChange={(e) => setDetalle(s => ({ ...s, telefono: e.target.value }))} required disabled={!canAddDetalle} />
              </div>
              <button className="btn btn-primary" type="submit" disabled={!canAddDetalle}>Agregar</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
