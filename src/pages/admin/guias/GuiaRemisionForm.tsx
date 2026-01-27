import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';

type Ruta = { id_ruta: string; origen: string; destino: string };

type Transporte = { id_transporte: string; placa: string };

type Conductor = { id_conductor: string; nombre: string };

type CreateGuiaDto = {
  numero_guia?: string;
  punto_partida: string;
  punto_llegada: string;
  motivo_traslado: string;
  id_ruta: string;
  id_transporte: string;
  id_conductor: string;
  id_usuario_encargado: string;
};

export default function GuiaRemisionForm() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [transportes, setTransportes] = useState<Transporte[]>([]);
  const [conductores, setConductores] = useState<Conductor[]>([]);

  const [form, setForm] = useState<Omit<CreateGuiaDto, 'id_usuario_encargado'>>({
    numero_guia: '',
    punto_partida: '',
    punto_llegada: '',
    motivo_traslado: '',
    id_ruta: '',
    id_transporte: '',
    id_conductor: '',
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [r, t, c] = await Promise.all([
          api.get('/ruta-entrega'),
          api.get('/transporte'),
          api.get('/conductor'),
        ]);
        setRutas(r.data ?? []);
        setTransportes(t.data ?? []);
        setConductores(c.data ?? []);
      } catch (e: any) {
        setError(e?.response?.data?.message ?? 'No se pudo cargar catálogos');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);

    try {
      setSaving(true);
      if (!userId) throw new Error('No autenticado');

      const payload: CreateGuiaDto = {
        ...form,
        numero_guia: form.numero_guia?.trim() ? form.numero_guia.trim() : undefined,
        id_usuario_encargado: userId,
      };

      await api.post('/guia-remision', payload);
      setOk('Guía creada');
      navigate('/admin/guias');
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'No se pudo crear la guía');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Nueva Guía de Remisión</h5>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/admin/guias')}>
            Volver
          </button>
        </div>

        {error && (
          <Alert kind="danger" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        {ok && (
          <Alert kind="success" onClose={() => setOk(null)}>
            {ok}
          </Alert>
        )}

        <form onSubmit={submit} className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Número guía</label>
            <input
              className="form-control"
              value={form.numero_guia}
              onChange={(e) => setForm({ ...form, numero_guia: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Punto partida</label>
            <input
              className="form-control"
              value={form.punto_partida}
              onChange={(e) => setForm({ ...form, punto_partida: e.target.value })}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Punto llegada</label>
            <input
              className="form-control"
              value={form.punto_llegada}
              onChange={(e) => setForm({ ...form, punto_llegada: e.target.value })}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label">Motivo traslado</label>
            <input
              className="form-control"
              value={form.motivo_traslado}
              onChange={(e) => setForm({ ...form, motivo_traslado: e.target.value })}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Ruta</label>
            <select
              className="form-select"
              value={form.id_ruta}
              onChange={(e) => setForm({ ...form, id_ruta: e.target.value })}
              required
            >
              <option value="">Seleccione...</option>
              {rutas.map((r) => (
                <option key={r.id_ruta} value={r.id_ruta}>
                  {r.origen} → {r.destino}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Transporte</label>
            <select
              className="form-select"
              value={form.id_transporte}
              onChange={(e) => setForm({ ...form, id_transporte: e.target.value })}
              required
            >
              <option value="">Seleccione...</option>
              {transportes.map((t) => (
                <option key={t.id_transporte} value={t.id_transporte}>
                  {t.placa}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Conductor</label>
            <select
              className="form-select"
              value={form.id_conductor}
              onChange={(e) => setForm({ ...form, id_conductor: e.target.value })}
              required
            >
              <option value="">Seleccione...</option>
              {conductores.map((c) => (
                <option key={c.id_conductor} value={c.id_conductor}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 d-flex gap-2">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear'}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/admin/guias')}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
