import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Producto, Role } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { can } from '../../../types';

type Bodega = {
  id_bodega: string;
  numero?: number; // tu consecutivo
  nombre: string;
  ubicacion: string;
};

type StockRow = { id_producto: string; stock: number };

type Item = {
  id_producto: string;
  cantidad: number;
};

const CREATE_ENDPOINT = '/movimiento-inventario'; // 👈 cambia si tu backend usa otro

export default function MovimientoForm() {
  const nav = useNavigate();
  const { role, bodegaId } = useAuth();

  const allowed = useMemo(() => can(role, 'movimiento:create'), [role]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [bodegas, setBodegas] = useState<Bodega[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);

  const [idBodegaOrigen, setIdBodegaOrigen] = useState('');
  const [idBodegaDestino, setIdBodegaDestino] = useState('');

  const [observacion, setObservacion] = useState('');

  const [items, setItems] = useState<Item[]>([{ id_producto: '', cantidad: 1 }]);

  // stock por bodega (si tu backend ya lo tiene)
  const [stockMap, setStockMap] = useState<Record<string, number>>({}); // id_producto -> stock

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [bRes, pRes] = await Promise.all([
          api.get<Bodega[]>('/bodega'),
          api.get<Producto[]>('/producto'),
        ]);
        setBodegas(Array.isArray(bRes.data) ? bRes.data : []);
        setProductos(Array.isArray(pRes.data) ? pRes.data : []);
        const bodegasArr = Array.isArray(bRes.data) ? bRes.data : [];
        setBodegas(bodegasArr);

        const productosArr = Array.isArray(pRes.data) ? pRes.data : [];
        setProductos(productosArr);

        // ✅ si es BODEGA, origen fijo
        if (role === 'BODEGA' && bodegaId) {
          setIdBodegaOrigen(bodegaId);
        }

      } catch (e: any) {
        setError(e?.response?.data?.message ?? 'No se pudo cargar bodegas/productos');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [role, bodegaId]);

  // intenta cargar stock por bodega si existe endpoint
  useEffect(() => {
    const loadStock = async () => {
      setStockMap({});
      if (!idBodegaOrigen) return;

      // 🔁 probamos 2 variantes comunes de endpoint (ajusta si el tuyo es distinto)
      const tryUrls = [
        `/stock-bodega/${idBodegaOrigen}`,
        `/stock-bodega?bodega=${encodeURIComponent(idBodegaOrigen)}`,
      ];

      for (const url of tryUrls) {
        try {
          const { data } = await api.get<StockRow[]>(url);
          if (Array.isArray(data)) {
            const m: Record<string, number> = {};
            for (const row of data) m[row.id_producto] = Number(row.stock ?? 0);
            setStockMap(m);
            return;
          }
        } catch {
          // sigue intentando otra URL
        }
      }
      // si no existe endpoint, no pasa nada: solo no validamos stock con mapa
    };

    void loadStock();
  }, [idBodegaOrigen]);

  const addItem = () => setItems((prev) => [...prev, { id_producto: '', cantidad: 1 }]);
  const removeItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const updateItem = (idx: number, patch: Partial<Item>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const productName = (idProducto: string) => {
    const p = productos.find((x) => x.id_producto === idProducto);
    return p ? `${p.codigo} — ${p.nombre}` : '—';
  };

  const stockOf = (idProducto: string) => {
    if (!idProducto) return null;
    const v = stockMap[idProducto];
    return typeof v === 'number' ? v : null;
  };

  const validate = () => {
    if (!allowed) return 'No tienes permisos para crear movimientos';
    if (!idBodegaOrigen) return 'Selecciona bodega origen';
    if (!idBodegaDestino) return 'Selecciona bodega destino';
    if (idBodegaOrigen === idBodegaDestino) return 'La bodega origen y destino no pueden ser la misma';

    if (!items.length) return 'Agrega al menos un producto';
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.id_producto) return `Selecciona producto en la fila #${i + 1}`;
      if (!Number.isFinite(it.cantidad) || it.cantidad <= 0) return `Cantidad inválida en la fila #${i + 1}`;
      // Validación stock si existe stockMap
      const s = stockOf(it.id_producto);
      if (s !== null && it.cantidad > s) {
        return `Stock insuficiente en origen para ${productName(it.id_producto)}. Disponible: ${s}`;
      }
    }
    // evitar repetidos
    const ids = items.map((x) => x.id_producto);
    const uniq = new Set(ids);
    if (uniq.size !== ids.length) return 'No repitas el mismo producto en varias filas (combínalo en una sola).';

    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        // ✅ “salida”/transfer entre bodegas
        id_bodega_origen: idBodegaOrigen,
        id_bodega_destino: idBodegaDestino,
        observacion: observacion?.trim() ? observacion.trim() : undefined,
        items: items.map((it) => ({
          id_producto: it.id_producto,
          cantidad: Number(it.cantidad),
        })),
        // ⚠️ NO mandes id_usuario: el backend debe tomarlo del JWT
      };

      const { data } = await api.post(CREATE_ENDPOINT, payload);

      // si backend devuelve warnings o mensaje
      const warnings = (data as any)?.warnings as string[] | undefined;
      const backendMsg = (data as any)?.mensaje || (data as any)?.message;

      if (warnings?.length) {
        setMsg(`${backendMsg ?? 'Movimiento creado'} — Advertencias: ${warnings.join(' | ')}`);
      } else {
        setMsg(backendMsg ?? 'Movimiento creado');
      }

      nav('/admin/movimientos', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'No se pudo guardar el movimiento');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 980 }}>
      <div className="d-flex justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">Nuevo movimiento</h1>
          <div className="text-body-secondary">
            Transferencia (salida) entre bodegas con múltiples productos.
          </div>
        </div>
        <Link to="/admin/movimientos" className="btn btn-outline-secondary">Volver</Link>
      </div>

      {(error || msg) && (
        <Alert
          kind={error ? 'danger' : 'success'}
          onClose={() => { setError(null); setMsg(null); }}
        >
          {error ?? msg}
        </Alert>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <Loader label="Cargando..." />
          ) : (
            <form onSubmit={onSubmit} className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Bodega origen *</label>
                  <select
                    className="form-select"
                    value={idBodegaOrigen}
                    onChange={(e) => setIdBodegaOrigen(e.target.value)}
                    disabled={role === 'BODEGA'} // si es BODEGA, no puede cambiar
                  >
                    <option value="">-- Selecciona --</option>
                    {bodegas.map((b) => (
                      <option key={b.id_bodega} value={b.id_bodega}>
                        {(b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '')}{b.nombre}
                      </option>
                    ))}
                  </select>
                  <div className="form-text">De aquí se descuenta el stock.</div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Bodega destino *</label>
                  <select
                    className="form-select"
                    value={idBodegaDestino}
                    onChange={(e) => setIdBodegaDestino(e.target.value)}
                  >
                    <option value="">-- Selecciona --</option>
                    {bodegas.filter((b) => b.id_bodega !== idBodegaOrigen).map((b) => (
                      <option key={b.id_bodega} value={b.id_bodega}>
                        {(b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '')}{b.nombre}
                      </option>
                    ))}
                  </select>
                  <div className="form-text">A aquí se suma el stock.</div>
                </div>

                <div className="col-12">
                  <label className="form-label">Observación</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                    placeholder="Ej: Transferencia a sucursal..."
                  />
                </div>
              </div>

              <hr className="my-2" />

              <div className="d-flex justify-content-between align-items-center">
                <div className="fw-semibold">Productos del movimiento</div>
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={addItem}>
                  + Agregar producto
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th style={{ width: '60%' }}>Producto *</th>
                      <th style={{ width: 140 }}>Cantidad *</th>
                      <th style={{ width: 160 }}>Stock (origen)</th>
                      <th style={{ width: 80 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, idx) => {
                      const s = stockOf(it.id_producto);
                      const low = s !== null && (s - it.cantidad) < 5;
                      return (
                        <tr key={idx}>
                          <td>
                            <select
                              className="form-select form-select-sm"
                              value={it.id_producto}
                              onChange={(e) => updateItem(idx, { id_producto: e.target.value })}
                            >
                              <option value="">-- Selecciona --</option>
                              {productos.map((p) => (
                                <option key={p.id_producto} value={p.id_producto}>
                                  {p.codigo} — {p.nombre}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              className="form-control form-control-sm"
                              type="number"
                              min={1}
                              step={1}
                              value={it.cantidad}
                              onChange={(e) => {
                                const n = Number(e.target.value);
                                updateItem(idx, { cantidad: Number.isFinite(n) ? Math.max(1, Math.trunc(n)) : 1 });
                              }}
                            />
                          </td>
                          <td>
                            {s === null ? (
                              <span className="text-body-secondary">—</span>
                            ) : (
                              <span className={low ? 'text-danger fw-semibold' : ''}>
                                {s} {low ? ' (quedará < 5)' : ''}
                              </span>
                            )}
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => removeItem(idx)}
                              disabled={items.length === 1}
                              title="Eliminar"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-primary" type="submit" disabled={saving || !allowed}>
                  {saving ? <Loader label="Guardando..." /> : 'Guardar movimiento'}
                </button>
              </div>

              {!allowed && (
                <div className="text-danger">
                  Tu rol no permite crear movimientos (solo ADMIN y BODEGA).
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
