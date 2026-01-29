import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Categoria } from '../../../types';
import { can } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
function apiErrorToText(err: any, fallback: string) {
    const data = err?.response?.data;
    const msg = data?.message;
    if (typeof msg === 'string')
        return msg;
    if (Array.isArray(msg))
        return msg.join(' | ');
    if (msg && typeof msg === 'object') {
        const inner = (msg as any).message;
        if (typeof inner === 'string')
            return inner;
        if (Array.isArray(inner))
            return inner.join(' | ');
    }
    return fallback;
}
export default function CategoriaList() {
    const { role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Categoria[]>([]);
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
            const { data } = await api.get<Categoria[]>('/categoria');
            setItems(data);
        }
        catch (err: any) {
            setError(apiErrorToText(err, 'Error cargando categorías'));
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
        return items.filter((c) => (c.nombre ?? '').toLowerCase().includes(t) || (c.descripcion ?? '').toLowerCase().includes(t));
    }, [items, q]);
    const onDelete = (id: string) => {
        if (!can(role, 'categoria:delete'))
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
            await api.delete(`/categoria/${confirmDeleteId}`);
            setMsg('Categoría eliminada');
            void load();
        }
        catch (err: any) {
            setError(apiErrorToText(err, 'No se pudo eliminar'));
        }
        finally {
            setDeleting(false);
            setConfirmDeleteId(null);
        }
    };
    return (<div>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">Categorías</h1>
          <div className="text-body-secondary">Endpoint: <code>/categoria</code></div>
        </div>
        {can(role, 'categoria:create') && (<Link to="/admin/categorias/nuevo" className="btn btn-primary">
            <i className="bi bi-plus-lg me-2"/> Nueva
          </Link>)}
      </div>

      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
          {error ?? msg}
        </Alert>)}

      <div className="card">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-12 col-md-6">
              <input className="form-control" placeholder="Buscar por nombre o descripción..." value={q} onChange={(e) => setQ(e.target.value)}/>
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
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th style={{ width: 160 }}/>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (<tr key={c.id_categoria}>
                      <td className="fw-semibold">{c.nombre}</td>
                      <td className="text-body-secondary">{c.descripcion || '—'}</td>
                      <td className="text-end">
                        {can(role, 'categoria:update') && (<Link className="btn btn-sm btn-outline-primary me-2" to={`/admin/categorias/${c.id_categoria}`}>Editar</Link>)}
                        {can(role, 'categoria:delete') && (<button className="btn btn-sm btn-outline-danger" onClick={() => void onDelete(c.id_categoria)}>Eliminar</button>)}
                        {!can(role, 'categoria:update') && !can(role, 'categoria:delete') && (<span className="text-body-secondary">Sin acciones</span>)}
                      </td>
                    </tr>))}
                  {filtered.length === 0 && (<tr>
                      <td colSpan={3} className="text-center text-body-secondary py-4">
                        No hay categorías.
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>)}
        </div>
      </div>

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar categoría" message="¿Eliminar esta categoría?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
