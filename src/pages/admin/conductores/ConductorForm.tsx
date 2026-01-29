import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type Conductor = {
    id_conductor: string;
    nombre: string;
    cedula: string;
    licencia: string;
    telefono: string;
    estado: boolean;
};
export default function ConductorForm() {
    const { id } = useParams();
    const isNew = !id || id === 'nuevo';
    const nav = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [form, setForm] = useState({
        nombre: '',
        cedula: '',
        licencia: '',
        telefono: '',
        estado: 'ACTIVO' as 'ACTIVO' | 'INACTIVO',
    });
    useEffect(() => {
        const load = async () => {
            if (isNew)
                return;
            try {
                setLoading(true);
                const { data } = await api.get<Conductor>(`/conductor/${id}`);
                setForm({
                    nombre: data.nombre ?? '',
                    cedula: data.cedula ?? '',
                    licencia: data.licencia ?? '',
                    telefono: data.telefono ?? '',
                    estado: data.estado ? 'ACTIVO' : 'INACTIVO',
                });
            }
            catch (e: any) {
                setError(e?.response?.data?.message || 'No se pudo cargar el conductor');
            }
            finally {
                setLoading(false);
            }
        };
        load();
    }, [id, isNew]);
    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            setLoading(true);
            const payload = {
                ...form,
                estado: form.estado === 'ACTIVO',
            };
            if (isNew) {
                await api.post('/conductor', payload);
            }
            else {
                await api.put(`/conductor/${id}`, payload);
            }
            nav('/admin/conductores', {
                replace: true,
                state: {
                    flash: {
                        kind: 'success',
                        message: isNew ? 'Conductor creado correctamente.' : 'Conductor actualizado correctamente.',
                    },
                },
            });
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo guardar');
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <div className="fw-semibold">{isNew ? 'Nuevo Conductor' : 'Editar Conductor'}</div>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => nav(-1)}>
          Volver
        </button>
      </div>
      <div className="card-body">
        {error && <Alert kind="danger">{error}</Alert>}
        {loading && <Loader />}

        <form onSubmit={save} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Cédula</label>
            <input className="form-control" value={form.cedula} onChange={(e) => setForm((p) => ({ ...p, cedula: e.target.value }))} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Licencia</label>
            <input className="form-control" value={form.licencia} onChange={(e) => setForm((p) => ({ ...p, licencia: e.target.value }))} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Teléfono</label>
            <input className="form-control" value={form.telefono} onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Estado</label>
            <select className="form-select" value={form.estado} onChange={(e) => setForm((p) => ({ ...p, estado: e.target.value as any }))}>
              <option value="ACTIVO">ACTIVO</option>
              <option value="INACTIVO">INACTIVO</option>
            </select>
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
