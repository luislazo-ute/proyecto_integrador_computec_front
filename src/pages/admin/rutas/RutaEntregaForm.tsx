import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
type Bodega = {
    id_bodega: number;
    nombre: string;
};
type Transporte = {
    id_transporte: string;
    placa: string;
    marca?: string;
};
type CreateRutaDto = {
    nombre_ruta: string;
    fecha_programada: string;
    id_bodega: number;
    id_transporte: string;
    id_usuario_encargado?: string;
};
export default function RutaEntregaForm() {
    const navigate = useNavigate();
    const { userId } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [bodegas, setBodegas] = useState<Bodega[]>([]);
    const [transportes, setTransportes] = useState<Transporte[]>([]);
    const [form, setForm] = useState<CreateRutaDto>({
        nombre_ruta: '',
        fecha_programada: new Date().toISOString().slice(0, 10),
        id_bodega: 0,
        id_transporte: '',
    });
    useEffect(() => {
        (async () => {
            try {
                const [b, t] = await Promise.all([api.get('/bodega'), api.get('/transporte')]);
                setBodegas(b.data ?? []);
                setTransportes(t.data ?? []);
                setForm(f => ({
                    ...f,
                    id_bodega: (b.data?.[0]?.id_bodega ?? 0),
                    id_transporte: (t.data?.[0]?.id_transporte ?? ''),
                }));
            }
            catch (e: any) {
                setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar datos');
            }
            finally {
                setLoading(false);
            }
        })();
    }, []);
    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            if (!userId)
                throw new Error('No autenticado');
            await api.post('/ruta-entrega', {
                ...form,
                id_usuario_encargado: userId,
            });
            navigate('/admin/rutas', {
                replace: true,
                state: { flash: { kind: 'success', message: 'Ruta creada correctamente.' } },
            });
        }
        catch (e: any) {
            setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo crear la ruta');
        }
        finally {
            setSaving(false);
        }
    }
    if (loading)
        return <Loader />;
    return (<div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <strong>Nueva Ruta de Entrega</strong>
      </div>
      <div className="card-body">
        {error && (<Alert kind="danger" onClose={() => setError(null)}>
            {error}
          </Alert>)}

        <form onSubmit={onSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Nombre ruta</label>
            <input className="form-control" value={form.nombre_ruta} onChange={(e) => setForm({ ...form, nombre_ruta: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Fecha programada</label>
            <input type="date" className="form-control" value={form.fecha_programada} onChange={(e) => setForm({ ...form, fecha_programada: e.target.value })} required/>
          </div>

          <div className="col-md-6">
            <label className="form-label">Bodega</label>
            <select className="form-select" value={form.id_bodega} onChange={(e) => setForm({ ...form, id_bodega: Number(e.target.value) })} required>
              {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                  {b.nombre}
                </option>))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Transporte</label>
            <select className="form-select" value={form.id_transporte} onChange={(e) => setForm({ ...form, id_transporte: e.target.value })} required>
              {transportes.map((t) => (<option key={t.id_transporte} value={t.id_transporte}>
                  {t.placa} {t.marca ? `(${t.marca})` : ''}
                </option>))}
            </select>
          </div>

          <div className="col-12 d-flex gap-2">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear'}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>);
}
