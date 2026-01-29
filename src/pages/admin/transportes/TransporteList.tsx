import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Transporte } from '../../../types';
import { can } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
export default function TransporteList() {
    const { role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Transporte[]>([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get<Transporte[]>('/transporte');
            setItems(data);
        }
        catch (err: any) {
            setError(err?.response?.data?.message ?? 'Error cargando transportes');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => { void load(); }, []);
    useEffect(() => {
        const flash = (location.state as any)?.flash;
        if (flash?.kind === 'success' && typeof flash?.message === 'string') {
            setMsg(flash.message);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, []);
    const filtered = useMemo(() => {
        const t = q.trim().toLowerCase();
        if (!t)
            return items;
        return items.filter((x) => [x.placa, x.tipo_vehiculo, x.estado].some((v) => (v ?? '').toLowerCase().includes(t)));
    }, [items, q]);
    const onDelete = (id: string) => {
        if (!can(role, 'transporte:delete'))
            return;
        setConfirmDeleteId(id);
    };
    const confirmDelete = async () => {
        if (!confirmDeleteId)
            return;
        setError(null);
        setMsg(null);
        setDeleting(true);
        try {
            await api.delete(`/transporte/${confirmDeleteId}`);
            setMsg('Transporte eliminado');
            void load();
        }
        catch (err: any) {
            setError(err?.response?.data?.message ?? 'No se pudo eliminar');
        }
        finally {
            setDeleting(false);
            setConfirmDeleteId(null);
        }
    };
    return (<div>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">Transportes</h1>
          <div className="text-body-secondary">Endpoint: <code>/transporte</code></div>
        </div>
        {can(role, 'transporte:create') && (<Link to="/admin/transportes/nuevo" className="btn btn-primary">
            <i className="bi bi-plus-lg me-2"/> Nuevo
          </Link>)}
      </div>

      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
          {error ?? msg}
        </Alert>)}

      <div className="card">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-12 col-md-6">
              <input className="form-control" placeholder="Buscar por placa, tipo o estado..." value={q} onChange={(e) => setQ(e.target.value)}/>
            </div>
            <div className="col-12 col-md-6 d-flex justify-content-md-end">
              <button className="btn btn-outline-secondary" onClick={() => void load()}>
                <i className="bi bi-arrow-clockwise me-2"/> Refrescar
              </button>
            </div>
          </div>

          {loading ? (<Loader label="Cargando..."/>) : (<div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Placa</th>
                    <th>Tipo</th>
                    <th className="text-end">Capacidad</th>
                    <th>Estado</th>
                    <th style={{ width: 200 }}/>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (<tr key={t.id_transporte}>
                      <td className="fw-semibold">{t.placa}</td>
                      <td>{t.tipo_vehiculo}</td>
                      <td className="text-end">{Number(t.capacidad).toFixed(2)}</td>
                      <td><span className="badge text-bg-secondary">{t.estado}</span></td>
                      <td className="text-end">
                        {can(role, 'transporte:update') && (<Link className="btn btn-sm btn-outline-primary me-2" to={`/admin/transportes/${t.id_transporte}`}>Editar</Link>)}
                        {can(role, 'transporte:delete') && (<button className="btn btn-sm btn-outline-danger" onClick={() => void onDelete(t.id_transporte)}>Eliminar</button>)}
                        {!can(role, 'transporte:update') && !can(role, 'transporte:delete') && (<span className="text-body-secondary">Sin acciones</span>)}
                      </td>
                    </tr>))}
                  {filtered.length === 0 && (<tr>
                      <td colSpan={5} className="text-center text-body-secondary py-4">No hay transportes.</td>
                    </tr>)}
                </tbody>
              </table>
            </div>)}
        </div>
      </div>

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar transporte" message="¿Eliminar este transporte?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
