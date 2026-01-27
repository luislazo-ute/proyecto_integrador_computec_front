import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Categoria, Producto } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { can } from '../../../types';

function errorToText(err: any) {
  const data = err?.response?.data;
  if (!data) return err?.message || 'No se pudo guardar';
  if (typeof data === 'string') return data;
  if (Array.isArray(data?.message)) return data.message.join(' | ');
  if (typeof data?.message === 'string') return data.message;
  if (typeof data?.error === 'string') return data.error;
  try {
    return JSON.stringify(data);
  } catch {
    return 'No se pudo guardar';
  }
}

export default function ProductoForm() {
  const { id } = useParams();
  const isNew = id === 'nuevo' || !id;
  const { role } = useAuth();
  const navigate = useNavigate();

  const [cats, setCats] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    id_categoria: '',
    codigo: '', // ✅ se mostrará solo en edición (lo genera backend)
    nombre: '',
    descripcion: '',
    precio_compra: 0,
    precio_venta: 0,
    stock_actual: 0,
    peso: 0,
    tipo_unidad: 'unidad',
    unidad_embalaje: 'caja',
    estado: true,
  });

  const [file, setFile] = useState<File | null>(null);

  const allowed = useMemo(
    () => (isNew ? can(role, 'producto:create') : can(role, 'producto:update')),
    [isNew, role],
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [{ data: categorias }, productoRes] = await Promise.all([
          api.get<Categoria[]>('/categoria'),
          isNew ? Promise.resolve(null) : api.get<Producto>(`/producto/${id}`),
        ]);

        setCats(Array.isArray(categorias) ? categorias : []);

        if (!isNew && productoRes) {
          const p = productoRes.data;
          setForm({
            id_categoria: (p as any).id_categoria,
            codigo: (p as any).codigo || '',
            nombre: (p as any).nombre || '',
            descripcion: (p as any).descripcion ?? '',
            precio_compra: Number((p as any).precio_compra),
            precio_venta: Number((p as any).precio_venta),
            stock_actual: Number((p as any).stock_actual),
            peso: Number((p as any).peso),
            tipo_unidad: (p as any).tipo_unidad || 'unidad',
            unidad_embalaje: (p as any).unidad_embalaje || 'caja',
            estado: Boolean((p as any).estado),
          });
        } else if (isNew) {
          // ✅ al crear, el código lo genera el backend: lo dejamos vacío
          setForm((prev) => ({ ...prev, codigo: '' }));
        }
      } catch (err: any) {
        setError(errorToText(err) ?? 'No se pudo cargar la información');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id, isNew]);

  const setField = (name: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);

    if (!allowed) {
      setError('No tienes permisos para esta acción');
      return;
    }

    if (!form.id_categoria) return setError('Selecciona una categoría');
    if (!form.nombre.trim()) return setError('El nombre es obligatorio');

    setSaving(true);
    try {
      const fd = new FormData();

      // ✅ Enviamos todo EXCEPTO codigo cuando es nuevo
      Object.entries(form).forEach(([k, v]) => {
        if (isNew && k === 'codigo') return; // 👈 clave
        fd.append(k, String(v));
      });

      if (file) fd.append('imagen', file);

      if (isNew) {
        await api.post('/producto', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg('Producto creado');
      } else {
        await api.put(`/producto/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg('Producto actualizado');
      }

      navigate('/admin/productos', { replace: true });
    } catch (err: any) {
      setError(errorToText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 920 }}>
      <div className="d-flex justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">{isNew ? 'Nuevo' : 'Editar'} producto</h1>
          <div className="text-body-secondary">Incluye carga opcional de imagen (multipart/form-data).</div>
        </div>
        <Link to="/admin/productos" className="btn btn-outline-secondary">
          Volver
        </Link>
      </div>

      {(error || msg) && (
        <Alert
          kind={error ? 'danger' : 'success'}
          onClose={() => {
            setError(null);
            setMsg(null);
          }}
        >
          {error ?? msg}
        </Alert>
      )}

      <div className="card">
        <div className="card-body">
          {loading ? (
            <Loader label="Cargando..." />
          ) : (
            <form onSubmit={onSubmit} className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Categoría *</label>
                <select
                  className="form-select"
                  value={form.id_categoria}
                  onChange={(e) => setField('id_categoria', e.target.value)}
                >
                  <option value="">-- Selecciona --</option>
                  {cats.map((c) => (
                    <option key={c.id_categoria} value={c.id_categoria}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* ✅ Código: solo visible en edición (ya generado) */}
              {!isNew && (
                <div className="col-12 col-md-6">
                  <label className="form-label">Código</label>
                  <input className="form-control" value={form.codigo} readOnly />
                  <div className="form-text">
                    El código se genera automáticamente por categoría (ej: PER-0001).
                  </div>
                </div>
              )}

              <div className="col-12 col-md-6">
                <label className="form-label">Nombre *</label>
                <input
                  className="form-control"
                  value={form.nombre}
                  onChange={(e) => setField('nombre', e.target.value)}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Estado</label>
                <select
                  className="form-select"
                  value={String(form.estado)}
                  onChange={(e) => setField('estado', e.target.value === 'true')}
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Descripción</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={form.descripcion}
                  onChange={(e) => setField('descripcion', e.target.value)}
                />
              </div>

              <div className="col-12 col-md-3">
                <label className="form-label">Precio compra</label>
                <input
                  className="form-control"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.precio_compra}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setField('precio_compra', Number.isFinite(n) ? Math.max(0, n) : 0);
                  }}
                />
              </div>

              <div className="col-12 col-md-3">
                <label className="form-label">Precio venta</label>
                <input
                  className="form-control"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.precio_venta}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setField('precio_venta', Number.isFinite(n) ? Math.max(0, n) : 0);
                  }}
                />
              </div>

              <div className="col-12 col-md-3">
                <label className="form-label">Stock</label>
                <input
                  className="form-control"
                  type="number"
                  min={0}
                  step={1}
                  value={form.stock_actual}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setField('stock_actual', Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
                  }}
                />
              </div>

              <div className="col-12 col-md-3">
                <label className="form-label">Peso</label>
                <input
                  className="form-control"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.peso}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setField('peso', Number.isFinite(n) ? Math.max(0, n) : 0);
                  }}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Tipo unidad</label>
                <input
                  className="form-control"
                  value={form.tipo_unidad}
                  onChange={(e) => setField('tipo_unidad', e.target.value)}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Unidad embalaje</label>
                <input
                  className="form-control"
                  value={form.unidad_embalaje}
                  onChange={(e) => setField('unidad_embalaje', e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label">Imagen (opcional)</label>
                <input
                  className="form-control"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                <small className="text-body-secondary">
                  Se envía como campo <code>imagen</code> a la API.
                </small>
              </div>

              <div className="col-12">
                <button className="btn btn-primary" type="submit" disabled={saving || !allowed}>
                  {saving ? <Loader label="Guardando..." /> : 'Guardar'}
                </button>
                {!allowed && <span className="ms-3 text-danger">Tu rol no permite crear/editar productos.</span>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
