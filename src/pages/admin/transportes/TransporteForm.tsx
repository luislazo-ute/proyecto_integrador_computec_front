import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Transporte } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { can } from '../../../types';
export default function TransporteForm() {
    const { id } = useParams();
    const isNew = id === 'nuevo' || !id;
    const { role } = useAuth();
    const navigate = useNavigate();
    const allowed = useMemo(() => (isNew ? can(role, 'transporte:create') : can(role, 'transporte:update')), [isNew, role]);
    const [loading, setLoading] = useState<boolean>(!isNew);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [form, setForm] = useState({
        placa: '',
        tipo_vehiculo: 'camioneta',
        capacidad: 0,
        estado: 'disponible',
    });
    useEffect(() => {
        if (isNew)
            return;
        const load = async () => {
            try {
                const { data } = await api.get<Transporte>(`/transporte/${id}`);
                setForm({
                    placa: data.placa,
                    tipo_vehiculo: data.tipo_vehiculo,
                    capacidad: Number(data.capacidad),
                    estado: data.estado,
                });
            }
            catch (err: any) {
                setError(err?.response?.data?.message ?? 'No se pudo cargar el transporte');
            }
            finally {
                setLoading(false);
            }
        };
        void load();
    }, [id, isNew]);
    const setField = (k: keyof typeof form, v: any) => setForm((p) => ({ ...p, [k]: v }));
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!allowed)
            return setError('No tienes permisos para esta acción');
        if (!form.placa.trim())
            return setError('La placa es obligatoria');
        setSaving(true);
        try {
            if (isNew) {
                await api.post('/transporte', {
                    placa: form.placa.trim(),
                    tipo_vehiculo: form.tipo_vehiculo.trim(),
                    capacidad: Number(form.capacidad),
                    estado: form.estado.trim(),
                });
                navigate('/admin/transportes', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Transporte creado correctamente.' } },
                });
            }
            else {
                await api.put(`/transporte/${id}`, {
                    placa: form.placa.trim(),
                    tipo_vehiculo: form.tipo_vehiculo.trim(),
                    capacidad: Number(form.capacidad),
                    estado: form.estado.trim(),
                });
                navigate('/admin/transportes', {
                    replace: true,
                    state: { flash: { kind: 'success', message: 'Transporte actualizado correctamente.' } },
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
          <h1 className="h4 fw-semibold mb-1">{isNew ? 'Nuevo' : 'Editar'} transporte</h1>
          <div className="text-body-secondary">Reglas por rol: solo ADMIN puede eliminar; LOGISTICA puede crear/editar.</div>
        </div>
        <Link to="/admin/transportes" className="btn btn-outline-secondary">Volver</Link>
      </div>

      {error && (<Alert kind="danger" onClose={() => { setError(null); }}>
          {error}
        </Alert>)}

      <div className="card">
        <div className="card-body">
          {loading ? (<Loader label="Cargando..."/>) : (<form onSubmit={onSubmit} className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Placa *</label>
                <input className="form-control" value={form.placa} onChange={(e) => setField('placa', e.target.value)}/>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label">Tipo vehículo</label>
                <input className="form-control" value={form.tipo_vehiculo} onChange={(e) => setField('tipo_vehiculo', e.target.value)}/>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Capacidad</label>
                <input className="form-control" type="number" min={0} step="0.01" value={form.capacidad} onChange={(e) => {
                const n = Number(e.target.value);
                setField('capacidad', Number.isFinite(n) ? Math.max(0, n) : 0);
            }}/>
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label">Estado</label>
                <input className="form-control" value={form.estado} onChange={(e) => setField('estado', e.target.value)}/>
              </div>

              <div className="col-12">
                <button className="btn btn-primary" type="submit" disabled={saving || !allowed}>
                  {saving ? <Loader label="Guardando..."/> : 'Guardar'}
                </button>
                {!allowed && <span className="ms-3 text-danger">Tu rol no permite crear/editar transportes.</span>}
              </div>
            </form>)}
        </div>
      </div>
    </div>);
}
