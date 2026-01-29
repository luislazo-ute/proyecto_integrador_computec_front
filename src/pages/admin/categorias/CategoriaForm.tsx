import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Categoria } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { can } from '../../../types';
export default function CategoriaForm() {
    const { id } = useParams();
    const isNew = id === 'nuevo' || !id;
    const { role } = useAuth();
    const navigate = useNavigate();
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [loading, setLoading] = useState<boolean>(!isNew);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    useEffect(() => {
        if (isNew)
            return;
        const load = async () => {
            try {
                const { data } = await api.get<Categoria>(`/categoria/${id}`);
                setNombre(data.nombre);
                setDescripcion(data.descripcion ?? '');
            }
            catch (err: any) {
                setError(err?.response?.data?.message ?? 'No se pudo cargar la categoría');
            }
            finally {
                setLoading(false);
            }
        };
        void load();
    }, [id, isNew]);
    const allowed = isNew ? can(role, 'categoria:create') : can(role, 'categoria:update');
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMsg(null);
        if (!allowed) {
            setError('No tienes permisos para esta acción');
            return;
        }
        if (!nombre.trim()) {
            setError('El nombre es obligatorio');
            return;
        }
        setSaving(true);
        try {
            if (isNew) {
                await api.post('/categoria', { nombre: nombre.trim(), descripcion: descripcion.trim() || undefined });
                navigate('/admin/categorias', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Categoría creada correctamente.' } },
                });
            }
            else {
                await api.put(`/categoria/${id}`, { nombre: nombre.trim(), descripcion: descripcion.trim() || undefined });
                navigate('/admin/categorias', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Categoría actualizada correctamente.' } },
                });
            }
        }
        catch (err: any) {
            setError(err?.response?.data?.message ?? 'No se pudo guardar');
        }
        finally {
            setSaving(false);
        }
    };
    return (<div style={{ maxWidth: 720 }}>
      <div className="d-flex justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">{isNew ? 'Nueva' : 'Editar'} categoría</h1>
          <div className="text-body-secondary">Validaciones básicas y mensajes de éxito/error.</div>
        </div>
        <Link to="/admin/categorias" className="btn btn-outline-secondary">Volver</Link>
      </div>

      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
          {error ?? msg}
        </Alert>)}

      <div className="card">
        <div className="card-body">
          {loading ? (<Loader label="Cargando..."/>) : (<form onSubmit={onSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label">Nombre *</label>
                <input className="form-control" value={nombre} onChange={(e) => setNombre(e.target.value)}/>
              </div>
              <div>
                <label className="form-label">Descripción</label>
                <textarea className="form-control" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)}/>
              </div>

              <button className="btn btn-primary" type="submit" disabled={saving || !allowed}>
                {saving ? <Loader label="Guardando..."/> : 'Guardar'}
              </button>

              {!allowed && (<div className="text-danger">Tu rol no permite crear/editar categorías.</div>)}
            </form>)}
        </div>
      </div>
    </div>);
}
