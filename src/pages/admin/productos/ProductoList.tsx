import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Producto } from '../../../types';
import { can } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
function imageUrl(path: string) {
    const base = (import.meta.env.VITE_API_URL as string).replace(/\/$/, '');
    const normalized = path.replace(/\\/g, '/').replace(/^\.?\//, '');
    return `${base}/${normalized}`;
}
export default function ProductoList() {
    const { role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Producto[]>([]);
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
            const { data } = await api.get<Producto[]>('/producto');
            setItems(data);
        }
        catch (err: any) {
            setError(err?.response?.data?.message ?? 'Error cargando productos');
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
        return items.filter((p) => [p.codigo, p.nombre, p.descripcion, p.categoria?.nombre].some((v) => (v ?? '').toString().toLowerCase().includes(t)));
    }, [items, q]);
    const onDelete = (id: string) => {
        if (!can(role, 'producto:delete'))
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
            await api.delete(`/producto/${confirmDeleteId}`);
            setMsg('Producto eliminado');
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
          <h1 className="h4 fw-semibold mb-1">Productos</h1>
          <div className="text-body-secondary">Endpoint: <code>/producto</code></div>
        </div>
        {can(role, 'producto:create') && (<Link to="/admin/productos/nuevo" className="btn btn-primary">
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
              <input className="form-control" placeholder="Buscar por código, nombre, categoría..." value={q} onChange={(e) => setQ(e.target.value)}/>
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
                    <th style={{ width: 64 }}></th>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th className="text-end">Stock total</th>
                    <th className="text-end">P. venta</th>
                    <th style={{ width: 200 }}/>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (<tr key={p.id_producto}>
                      <td>
                        {p.imagen ? (<img src={imageUrl(p.imagen)} alt={p.nombre} style={{ width: 48, height: 48, objectFit: 'cover' }} className="rounded border"/>) : (<div className="rounded border d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                            <i className="bi bi-image text-body-secondary"/>
                          </div>)}
                      </td>
                      <td className="fw-semibold">{p.codigo}</td>
                      <td>{p.nombre}</td>
                      <td className="text-body-secondary">{p.categoria?.nombre ?? '—'}</td>
                      <td className="text-end">{p.stock_actual}</td>
                      <td className="text-end">{Number(p.precio_venta).toFixed(2)}</td>
                      <td className="text-end">
                        {can(role, 'producto:update') && (<Link className="btn btn-sm btn-outline-primary me-2" to={`/admin/productos/${p.id_producto}`}>Editar</Link>)}
                        {can(role, 'producto:delete') && (<button className="btn btn-sm btn-outline-danger" onClick={() => void onDelete(p.id_producto)}>Eliminar</button>)}
                        {!can(role, 'producto:update') && !can(role, 'producto:delete') && (<span className="text-body-secondary">Sin acciones</span>)}
                      </td>
                    </tr>))}
                  {filtered.length === 0 && (<tr>
                      <td colSpan={7} className="text-center text-body-secondary py-4">
                        No hay productos.
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>)}
        </div>
      </div>

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar producto" message="¿Eliminar este producto?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
