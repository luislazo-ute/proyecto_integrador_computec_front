import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
type Bodega = {
    id_bodega: string;
    numero?: number;
    nombre: string;
    ubicacion: string;
    responsable?: string | null;
    responsable_nombre?: string;
    responsable_username?: string;
};
const codigoBodega = (n?: number) => `BD-${String(n ?? 0).padStart(3, '0')}`;
function errorToText(e: any): string {
    const data = e?.response?.data;
    if (!data)
        return e?.message || 'Error';
    if (typeof data === 'string')
        return data;
    if (Array.isArray(data?.message))
        return data.message.join(' | ');
    if (typeof data?.message === 'string')
        return data.message;
    if (data?.message && typeof data?.message === 'object') {
        const inner = (data.message as any).message;
        if (Array.isArray(inner))
            return inner.join(' | ');
        if (typeof inner === 'string')
            return inner;
    }
    if (typeof data?.error === 'string')
        return data.error;
    try {
        return JSON.stringify(data);
    }
    catch {
        return 'Error';
    }
}
export default function BodegaList() {
    const { role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Bodega[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');
    const [msg, setMsg] = useState<string>('');
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const isAdmin = String(role ?? '').toUpperCase() === 'ADMIN';
    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const { data } = await api.get<Bodega[]>('/bodega');
            setItems(Array.isArray(data) ? data : []);
        }
        catch (e: any) {
            setError(errorToText(e));
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
    }, []);
    useEffect(() => {
        const flash = (location.state as any)?.flash;
        if (flash?.kind === 'success' && typeof flash?.message === 'string') {
            setMsg(flash.message);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, []);
    const onDelete = (id: string) => {
        if (!isAdmin)
            return;
        setConfirmDeleteId(id);
    };
    const confirmDelete = async () => {
        if (!confirmDeleteId)
            return;
        setError('');
        setMsg('');
        setDeleting(true);
        try {
            await api.delete(`/bodega/${confirmDeleteId}`);
            setMsg('Bodega eliminada correctamente.');
            await load();
        }
        catch (e: any) {
            setError(errorToText(e));
        }
        finally {
            setDeleting(false);
            setConfirmDeleteId(null);
        }
    };
    if (loading)
        return <Loader />;
    return (<div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Bodegas</h5>
          {isAdmin && (<Link className="btn btn-primary" to="/admin/bodegas/nuevo">
              <i className="bi bi-plus-lg me-2"/> Nuevo
            </Link>)}
        </div>

        {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(''); setMsg(''); }}>
            {error || msg}
          </Alert>)}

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
              {items.map((b) => (<tr key={b.id_bodega}>
                  
                  <td className="text-body-secondary">{codigoBodega(b.numero)}</td>

                  <td>{b.nombre}</td>
                  <td>{b.ubicacion}</td>

                  <td>
                    
                    {b.responsable_nombre
                ? `${b.responsable_nombre}${b.responsable_username ? ` (${b.responsable_username})` : ''}`
                : b.responsable || '-'}
                  </td>

                  <td className="text-end">
                    {isAdmin ? (<>
                        <Link className="btn btn-sm btn-outline-secondary me-2" to={`/admin/bodegas/${b.id_bodega}`}>
                          Editar
                        </Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(b.id_bodega)}>
                          Eliminar
                        </button>
                      </>) : (<span className="text-body-secondary">Solo lectura</span>)}
                  </td>
                </tr>))}

              {items.length === 0 && (<tr>
                  <td colSpan={5} className="text-center text-body-secondary py-4">
                    No hay bodegas
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar bodega" message="¿Eliminar bodega?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
