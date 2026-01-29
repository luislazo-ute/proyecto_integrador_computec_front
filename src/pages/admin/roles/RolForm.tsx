import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type Rol = {
    _id: string;
    nombre: string;
    descripcion: string;
};
export default function RolForm() {
    const { id } = useParams();
    const isNew = id === 'nuevo';
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    useEffect(() => {
        if (isNew)
            return;
        (async () => {
            try {
                setLoading(true);
                const { data } = await api.get<Rol>(`/rol/${id}`);
                setNombre(data.nombre ?? '');
                setDescripcion(data.descripcion ?? '');
            }
            catch (e: any) {
                setErr(e?.response?.data?.message || 'Error cargando rol');
            }
            finally {
                setLoading(false);
            }
        })();
    }, [id, isNew]);
    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErr(null);
        try {
            setLoading(true);
            const payload = { nombre, descripcion };
            if (isNew) {
                await api.post('/rol', payload);
                navigate('/admin/roles', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Rol creado correctamente.' } },
                });
            }
            else {
                await api.patch(`/rol/${id}`, payload);
                navigate('/admin/roles', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Rol actualizado correctamente.' } },
                });
            }
        }
        catch (e: any) {
            setErr(e?.response?.data?.message || 'Error guardando rol');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">{isNew ? 'Nuevo rol' : 'Editar rol'}</h5>
          <button className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
            Volver
          </button>
        </div>

        {loading && <Loader />}
        {err && (<Alert kind="danger" onClose={() => setErr(null)}>
            {err}
          </Alert>)}

        <form onSubmit={submit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={nombre} onChange={(e) => setNombre(e.target.value)} required/>
          </div>
          <div className="col-12">
            <label className="form-label">Descripción</label>
            <textarea className="form-control" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)}/>
          </div>
          <div className="col-12">
            <button className="btn btn-primary" disabled={loading}>
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>);
}
