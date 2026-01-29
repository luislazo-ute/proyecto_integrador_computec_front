import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import type { Role } from '../../../types';
import { can } from '../../../types';
import { createReportTemplate } from '../../../lib/pdf/reportTemplate';
type Bodega = {
    id_bodega: string;
    numero?: number;
    nombre: string;
};
type Producto = {
    id_producto: string;
    codigo?: string;
    nombre: string;
};
type Movimiento = {
    id_movimiento: string;
    codigo: string;
    fecha_movimiento: string;
    id_bodega_origen: string;
    id_bodega_destino: string;
    id_usuario: string;
    usuario?: {
        _id: string;
        nombre?: string | null;
        username?: string | null;
    } | null;
    observacion?: string | null;
    detalles: Array<{
        id_detalle: string;
        id_producto: string;
        cantidad: number;
        producto?: {
            codigo?: string;
            nombre?: string;
        };
    }>;
};
function endOfDayIso(dateOnly: string) {
    if (!dateOnly)
        return undefined;
    const d = new Date(`${dateOnly}T23:59:59.999`);
    return d.toISOString();
}
function startOfDayIso(dateOnly: string) {
    if (!dateOnly)
        return undefined;
    const d = new Date(`${dateOnly}T00:00:00.000`);
    return d.toISOString();
}
export default function MovimientoList() {
    const { role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const allowedCreate = useMemo(() => can(role as Role | null, 'movimiento:create'), [role]);
    const allowedRead = useMemo(() => can(role as Role | null, 'movimiento:read'), [role]);
    const [loading, setLoading] = useState(true);
    const [rows, setRows] = useState<Movimiento[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [bodegas, setBodegas] = useState<Bodega[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [codigo, setCodigo] = useState('');
    const [tipo, setTipo] = useState<'entrada' | 'transferencia' | ''>('');
    const [idBodegaOrigen, setIdBodegaOrigen] = useState('');
    const [idBodegaDestino, setIdBodegaDestino] = useState('');
    const [idProducto, setIdProducto] = useState('');
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    useEffect(() => {
        const loadCatalogs = async () => {
            if (!allowedRead)
                return;
            try {
                const [bRes, pRes] = await Promise.all([
                    api.get<Bodega[]>('/bodega'),
                    api.get<Producto[]>('/producto'),
                ]);
                setBodegas(bRes.data ?? []);
                setProductos(pRes.data ?? []);
            }
            catch {
            }
        };
        void loadCatalogs();
    }, [allowedRead]);
    useEffect(() => {
        const flash = (location.state as any)?.flash;
        if (flash?.kind === 'success' && typeof flash?.message === 'string') {
            setMsg(flash.message);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, []);
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                if (!allowedRead) {
                    setRows([]);
                    return;
                }
                const params: any = {
                    codigo: codigo.trim() || undefined,
                    tipo: tipo || undefined,
                    id_bodega_origen: idBodegaOrigen || undefined,
                    id_bodega_destino: idBodegaDestino || undefined,
                    id_producto: idProducto || undefined,
                    fecha_inicio: desde ? startOfDayIso(desde) : undefined,
                    fecha_fin: hasta ? endOfDayIso(hasta) : undefined,
                };
                const { data } = await api.get<Movimiento[]>('/movimiento-inventario', { params });
                setRows(Array.isArray(data) ? data : []);
            }
            catch (e: any) {
                setError(e?.response?.data?.message ?? 'No se pudo cargar movimientos');
            }
            finally {
                setLoading(false);
            }
        };
        void load();
    }, [allowedRead, codigo, tipo, idBodegaOrigen, idBodegaDestino, idProducto, desde, hasta]);
    const bodegaLabelById = useMemo(() => {
        const m = new Map<string, string>();
        for (const b of bodegas) {
            const prefix = b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '';
            m.set(b.id_bodega, `${prefix}${b.nombre}`);
        }
        return m;
    }, [bodegas]);
    const productoLabelById = useMemo(() => {
        const m = new Map<string, string>();
        for (const p of productos) {
            m.set(p.id_producto, `${p.codigo ? `${p.codigo} — ` : ''}${p.nombre}`);
        }
        return m;
    }, [productos]);
    const exportPdf = async () => {
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
        const filtros = [
            codigo.trim() ? `Código: ${codigo.trim()}` : 'Código: Todos',
            tipo ? `Tipo: ${tipo}` : 'Tipo: Todos',
            idBodegaOrigen ? `Origen: ${bodegaLabelById.get(idBodegaOrigen) ?? idBodegaOrigen}` : 'Origen: Todos',
            idBodegaDestino ? `Destino: ${bodegaLabelById.get(idBodegaDestino) ?? idBodegaDestino}` : 'Destino: Todos',
            idProducto ? `Producto: ${productoLabelById.get(idProducto) ?? idProducto}` : 'Producto: Todos',
            desde ? `Desde: ${desde}` : null,
            hasta ? `Hasta: ${hasta}` : null,
        ].filter(Boolean);
        const template = await createReportTemplate(doc, {
            title: 'Reporte de Movimientos',
            subtitle: 'Movimientos de inventario',
            metaLine: String(filtros.join(' | ')),
        });
        const body = rows.map((m) => {
            const tipoLogico = m.id_bodega_origen === m.id_bodega_destino ? 'entrada' : 'transferencia';
            const items = (m.detalles ?? [])
                .map((d) => {
                const label = d.producto?.nombre
                    ? `${d.producto?.codigo ? `${d.producto.codigo} — ` : ''}${d.producto.nombre}`
                    : (productoLabelById.get(d.id_producto) ?? d.id_producto);
                return `${label} x${d.cantidad}`;
            })
                .join('\n');
            return [
                m.codigo,
                new Date(m.fecha_movimiento).toLocaleString(),
                tipoLogico,
                bodegaLabelById.get(m.id_bodega_origen) ?? m.id_bodega_origen,
                bodegaLabelById.get(m.id_bodega_destino) ?? m.id_bodega_destino,
                String(m.detalles?.length ?? 0),
                items || '—',
                m.observacion ?? '—',
            ];
        });
        autoTable(doc, {
            startY: template.tableStartY,
            ...template.tableDefaults,
            head: [["Código", "Fecha", "Tipo", "Origen", "Destino", "Ítems", "Detalle", "Obs."]],
            body,
            styles: { ...template.tableDefaults.styles, fontSize: 8, cellPadding: 3, overflow: 'ellipsize' },
            margin: {
                top: template.tableStartY,
                left: template.margin,
                right: template.margin,
                bottom: template.margin + template.footerHeight,
            },
            didDrawPage: (data: any) => {
                template.drawPage(data.pageNumber);
            },
            columnStyles: {
                0: { cellWidth: 80 },
                1: { cellWidth: 115 },
                2: { cellWidth: 70 },
                3: { cellWidth: 120 },
                4: { cellWidth: 120 },
                5: { halign: 'right', cellWidth: 40 },
                6: { cellWidth: 180, overflow: 'linebreak' },
                7: { cellWidth: 53, overflow: 'ellipsize' },
            },
        });
        template.finalize();
        doc.save(`movimientos_${new Date().toISOString().slice(0, 10)}.pdf`);
    };
    return (<div style={{ maxWidth: 1100 }}>
      <div className="d-flex justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">Movimientos de inventario</h1>
          <div className="text-body-secondary">Transferencias (salidas) entre bodegas.</div>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={exportPdf} disabled={loading || rows.length === 0}>
            Imprimir PDF
          </button>
          {allowedCreate && (<Link className="btn btn-primary" to="/admin/movimientos/nuevo">
              Nuevo movimiento
            </Link>)}
        </div>
      </div>

      {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
          {error ?? msg}
        </Alert>)}

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-12 col-md-3">
              <label className="form-label">Código</label>
              <input className="form-control" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="MOV-000001"/>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value as any)}>
                <option value="">Todos</option>
                <option value="entrada">Entrada</option>
                <option value="transferencia">Transferencia</option>
              </select>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label">Bodega origen</label>
              <select className="form-select" value={idBodegaOrigen} onChange={(e) => setIdBodegaOrigen(e.target.value)}>
                <option value="">Todas</option>
                {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                    {(b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '')}{b.nombre}
                  </option>))}
              </select>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label">Bodega destino</label>
              <select className="form-select" value={idBodegaDestino} onChange={(e) => setIdBodegaDestino(e.target.value)}>
                <option value="">Todas</option>
                {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                    {(b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '')}{b.nombre}
                  </option>))}
              </select>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Producto</label>
              <select className="form-select" value={idProducto} onChange={(e) => setIdProducto(e.target.value)}>
                <option value="">Todos</option>
                {productos.map((p) => (<option key={p.id_producto} value={p.id_producto}>
                    {p.codigo ? `${p.codigo} — ` : ''}{p.nombre}
                  </option>))}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Desde</label>
              <input type="date" className="form-control" value={desde} onChange={(e) => setDesde(e.target.value)}/>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Hasta</label>
              <input type="date" className="form-control" value={hasta} onChange={(e) => setHasta(e.target.value)}/>
            </div>
            <div className="col-12 col-md-2 d-flex align-items-end">
              <button className="btn btn-outline-secondary w-100" type="button" onClick={() => {
            setCodigo('');
            setTipo('');
            setIdBodegaOrigen('');
            setIdBodegaDestino('');
            setIdProducto('');
            setDesde('');
            setHasta('');
        }}>
                Limpiar
              </button>
            </div>
          </div>

          {loading ? (<Loader label="Cargando..."/>) : (<div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Fecha</th>
                    <th>Origen</th>
                    <th>Destino</th>
                    <th>Ítems</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((m) => (<tr key={m.id_movimiento}>
                      <td>{m.codigo}</td>
                      <td>{new Date(m.fecha_movimiento).toLocaleString()}</td>
                      <td>{bodegaLabelById.get(m.id_bodega_origen) ?? m.id_bodega_origen}</td>
                      <td>{bodegaLabelById.get(m.id_bodega_destino) ?? m.id_bodega_destino}</td>
                      <td>{m.detalles?.length ?? 0}</td>
                      <td className="text-body-secondary">{m.usuario?.nombre || m.usuario?.username || m.id_usuario || '—'}</td>
                    </tr>))}
                  {!rows.length && (<tr>
                      <td colSpan={6} className="text-center text-body-secondary py-4">
                        No hay movimientos registrados.
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>)}

          {!allowedRead && (<div className="text-danger">
              No tienes permisos para ver movimientos (solo ADMIN y BODEGA).
            </div>)}
        </div>
      </div>
    </div>);
}
