import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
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
    estado?: boolean;
};
function errorToText(e: any): string {
    const data = e?.response?.data;
    if (!data)
        return e?.message || 'Error';
    if (typeof data === 'string')
        return data;
    const msg = data?.message;
    if (typeof msg === 'string')
        return msg;
    if (Array.isArray(msg))
        return msg.join(' | ');
    if (msg && typeof msg === 'object') {
        const inner = (msg as any).message;
        if (Array.isArray(inner))
            return inner.join(' | ');
        if (typeof inner === 'string')
            return inner;
        try {
            return JSON.stringify(msg);
        }
        catch {
            return 'Error';
        }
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
export default function UsuarioForm() {
    const { id } = useParams<{
        id: string;
    }>();
    const isNew = id === 'nuevo';
    const nav = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');
    const [roles, setRoles] = useState<Rol[]>([]);
    const [form, setForm] = useState({
        nombre: '',
        username: '',
        email: '',
        telefono: '',
        id_rol: '',
        password: '',
        estado: true,
    });
    useEffect(() => {
        (async () => {
            setLoading(true);
            setError('');
            try {
                const r = await api.get<Rol[]>('/rol');
                setRoles(Array.isArray(r.data) ? r.data : []);
                if (!isNew && id) {
                    const u = await api.get<Usuario>(`/usuario/${id}`);
                    const idRol = typeof u.data.id_rol === 'string'
                        ? u.data.id_rol
                        : (u.data.id_rol?._id || '');
                    setForm((f) => ({
                        ...f,
                        nombre: u.data.nombre || '',
                        username: u.data.username || '',
                        email: u.data.email || '',
                        telefono: u.data.telefono || '',
                        id_rol: idRol,
                        estado: typeof u.data.estado === 'boolean' ? u.data.estado : true,
                        password: '',
                    }));
                }
            }
            catch (e: any) {
                setError(errorToText(e));
            }
            finally {
                setLoading(false);
            }
        })();
    }, [id, isNew]);
    async function onSubmit(ev: React.FormEvent) {
        ev.preventDefault();
        setError('');
        try {
            const payload: any = {
                nombre: form.nombre,
                username: form.username,
                email: form.email || undefined,
                telefono: form.telefono || undefined,
                id_rol: form.id_rol,
                estado: !!form.estado,
            };
            if (form.password.trim())
                payload.password = form.password;
            if (isNew) {
                if (!payload.password)
                    throw new Error('Debes ingresar una contraseña');
                await api.post('/usuario', payload);
            }
            else {
                await api.put(`/usuario/${id}`, payload);
            }
            nav('/admin/usuarios', {
                replace: true,
                state: {
                    flash: {
                        kind: 'success',
                        message: isNew ? 'Usuario creado correctamente.' : 'Usuario actualizado correctamente.',
                    },
                },
            });
        }
        catch (e: any) {
            setError(errorToText(e));
        }
    }
    if (loading)
        return <Loader />;
    return (<div className="card shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center">
        <div className="fw-semibold">{isNew ? 'Nuevo usuario' : 'Editar usuario'}</div>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => nav(-1)} type="button">
          Volver
        </button>
      </div>

      <div className="card-body">
        {error && <Alert kind="danger">{error}</Alert>}

        <form onSubmit={onSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Usuario</label>
            <input className="form-control" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Teléfono</label>
            <input className="form-control" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Rol</label>
            <select className="form-select" value={form.id_rol} onChange={(e) => setForm({ ...form, id_rol: e.target.value })} required>
              <option value="">Seleccione...</option>
              {roles.map((r) => (<option key={r._id} value={r._id}>
                  {r.nombre}
                </option>))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Contraseña {isNew ? '' : '(opcional)'}</label>
            <input className="form-control" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={isNew} autoComplete="new-password"/>
            {!isNew && <div className="form-text">Déjala vacía si no quieres cambiarla.</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label d-block">Estado</label>
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" checked={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.checked })} id="estadoSwitch"/>
              <label className="form-check-label" htmlFor="estadoSwitch">
                {form.estado ? 'Activo' : 'Inactivo'}
              </label>
            </div>
          </div>

          <div className="col-12 d-flex justify-content-end gap-2">
            <button type="submit" className="btn btn-primary">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>);
}
