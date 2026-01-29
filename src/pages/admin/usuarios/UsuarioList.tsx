import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type Rol = {
    _id: string;
    nombre: string;
};
type RolRef = string | Rol;
type Usuario = {
    _id: string;
    nombre: string;
    username: string;
    email?: string;
    telefono?: string;
    id_rol: RolRef;
};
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
    if (typeof data?.error === 'string')
        return data.error;
    try {
        return JSON.stringify(data);
    }
    catch {
        return 'Error';
    }
}
export default function UsuarioList() {
    const location = useLocation();
    const navigate = useNavigate();
    const [items, setItems] = useState<Usuario[]>([]);
    const [roles, setRoles] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');
    const [msg, setMsg] = useState<string>('');
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    async function load() {
        setLoading(true);
        setError('');
        try {
            const [uRes, rRes] = await Promise.all([api.get('/usuario'), api.get('/rol')]);
            setItems(Array.isArray(uRes.data) ? uRes.data : []);
            const map: Record<string, string> = {};
            (Array.isArray(rRes.data) ? rRes.data : []).forEach((r: Rol) => {
                map[r._id] = r.nombre;
            });
            setRoles(map);
        }
        catch (e: any) {
            setError(errorToText(e));
        }
        finally {
            setLoading(false);
        }
    }
    async function onDelete(id: string) {
        setConfirmDeleteId(id);
    }
    async function confirmDelete() {
        if (!confirmDeleteId)
            return;
        setError('');
        setMsg('');
        setDeleting(true);
        try {
            await api.delete(`/usuario/${confirmDeleteId}`);
            setMsg('Usuario eliminado');
            load();
        }
        catch (e: any) {
            setError(errorToText(e));
        }
        finally {
            setDeleting(false);
            setConfirmDeleteId(null);
        }
    }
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
    if (loading)
        return <Loader />;
    const rolLabel = (ref: RolRef) => {
        if (typeof ref === 'string')
            return roles[ref] || ref;
        return ref?.nombre || '—';
    };
    return (<div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Usuarios</h5>
        <Link className="btn btn-primary" to="/admin/usuarios/nuevo">
          <i className="bi bi-plus-lg me-2"/> Nuevo
        </Link>
      </div>

      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(''); setMsg(''); }}>
          {error || msg}
        </Alert>)}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Username</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th style={{ width: 160 }}/>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (<tr key={u._id}>
                <td>{u.nombre}</td>
                <td>{u.username}</td>
                <td>{u.email || '—'}</td>
                <td>{u.telefono || '—'}</td>
                <td>{rolLabel(u.id_rol)}</td>
                <td className="text-end">
                  <Link className="btn btn-sm btn-outline-primary me-2" to={`/admin/usuarios/${u._id}`}>
                    Editar
                  </Link>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(u._id)}>
                    Eliminar
                  </button>
                </td>
              </tr>))}
            {!items.length && (<tr>
                <td colSpan={6} className="text-center text-body-secondary py-4">
                  No hay usuarios
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>

      <Alert kind="info">
        <strong>Contraseñas:</strong> al crear usuario debes ingresar contraseña. Al editar, si dejas la contraseña vacía,
        no se cambia.
      </Alert>

      <ConfirmDialog open={!!confirmDeleteId} title="Eliminar usuario" message="¿Eliminar usuario?" confirmText="Eliminar" confirmKind="danger" busy={deleting} onCancel={() => setConfirmDeleteId(null)} onConfirm={() => void confirmDelete()}/>
    </div>);
}
