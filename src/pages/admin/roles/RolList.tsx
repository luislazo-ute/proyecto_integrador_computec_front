import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type Rol = {
    _id: string;
    nombre: string;
    descripcion: string;
};
export default function RolList() {
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Rol[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get('/rol');
            setItems(data ?? []);
        }
        catch (e: any) {
            setError(e?.response?.data?.message ?? 'No se pudo cargar roles');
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
    const remove = (id: string) => {
        setConfirmDeleteId(id);
    };
    const confirmDelete = async () => {
        if (!confirmDeleteId)
            return;
        setError(null);
        setDeleting(true);
        try {
            await api.delete(`/rol/${confirmDeleteId}`);
            setMsg('Rol eliminado');
            load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message ?? 'No se pudo eliminar');
        }
        finally {
            setDeleting(false);
            setConfirmDeleteId(null);
        }
    };
    return (<div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 m-0">Roles</h2>
        <Link to="/admin/roles/nuevo" className="btn btn-primary btn-sm">
          <i className="bi bi-plus-lg me-1"/> Nuevo rol
        </Link>
      </div>

      {loading && <Loader />}
      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
          {error ?? msg}
        </Alert>)}

      {!loading && !error && (<div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th style={{ width: 180 }}/>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (<tr key={r._id}>
                  <td>{r.nombre}</td>
                  <td>{r.descripcion}</td>
                  <td className="text-end">
                    <Link to={`/admin/roles/${r._id}`} className="btn btn-outline-secondary btn-sm me-2">
                      Editar
                    </Link>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => remove(r._id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>))}
              {items.length === 0 && (<tr>
                  <td colSpan={3} className="text-center text-body-secondary py-4">
                    Sin roles
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>)}

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar rol" message="¿Eliminar rol?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
