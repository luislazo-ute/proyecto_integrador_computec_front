import { useEffect, useMemo, useState } from 'react';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { createReportTemplate } from '../../../lib/pdf/reportTemplate';
type Producto = {
    id_producto: string;
    codigo?: string;
    nombre: string;
};
type Bodega = {
    id_bodega: string;
    numero?: number;
    nombre: string;
};
type Kardex = {
    id_kardex: string;
    id_producto: string;
    id_bodega: string;
    fecha: string;
    tipo: 'entrada' | 'salida';
    cantidad: number;
    saldo: number;
    descripcion?: string | null;
    producto?: {
        codigo?: string;
        nombre?: string;
    };
    movimiento?: {
        codigo?: string;
    };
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
export default function KardexList() {
    const [items, setItems] = useState<Kardex[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [bodegas, setBodegas] = useState<Bodega[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [idProducto, setIdProducto] = useState('');
    const [idBodega, setIdBodega] = useState('');
    const [tipo, setTipo] = useState<'entrada' | 'salida' | ''>('');
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    useEffect(() => {
        const loadCatalogs = async () => {
            setError(null);
            setLoading(true);
            try {
                const [pRes, bRes] = await Promise.all([
                    api.get<Producto[]>('/producto'),
                    api.get<Bodega[]>('/bodega'),
                ]);
                setProductos(pRes.data || []);
                setBodegas(bRes.data || []);
            }
            catch (e: any) {
                setError(e?.response?.data?.message || 'No se pudieron cargar catálogos');
            }
            finally {
                setLoading(false);
            }
        };
        void loadCatalogs();
    }, []);
    useEffect(() => {
        const loadKardex = async () => {
            setLoading(true);
            setError(null);
            try {
                const params: any = {
                    id_producto: idProducto || undefined,
                    id_bodega: idBodega || undefined,
                    tipo: tipo || undefined,
                    fecha_inicio: desde ? startOfDayIso(desde) : undefined,
                    fecha_fin: hasta ? endOfDayIso(hasta) : undefined,
                };
                const { data } = await api.get<Kardex[]>('/kardex', { params });
                setItems(Array.isArray(data) ? data : []);
            }
            catch (e: any) {
                setError(e?.response?.data?.message || 'No se pudo cargar kardex');
            }
            finally {
                setLoading(false);
            }
        };
        void loadKardex();
    }, [idProducto, idBodega, tipo, desde, hasta]);
    const productoLabelById = useMemo(() => {
        const m = new Map<string, string>();
        for (const p of productos)
            m.set(p.id_producto, `${p.codigo ? `${p.codigo} — ` : ''}${p.nombre}`);
        return m;
    }, [productos]);
    const bodegaLabelById = useMemo(() => {
        const m = new Map<string, string>();
        for (const b of bodegas) {
            const prefix = b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '';
            m.set(b.id_bodega, `${prefix}${b.nombre}`);
        }
        return m;
    }, [bodegas]);
    const exportPdf = async () => {
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
        const filtros = [
            idProducto ? `Producto: ${productoLabelById.get(idProducto) ?? idProducto}` : 'Producto: Todos',
            idBodega ? `Bodega: ${bodegaLabelById.get(idBodega) ?? idBodega}` : 'Bodega: Todas',
            tipo ? `Tipo: ${tipo}` : 'Tipo: Todos',
            desde ? `Desde: ${desde}` : null,
            hasta ? `Hasta: ${hasta}` : null,
        ].filter(Boolean);
        const template = await createReportTemplate(doc, {
            title: 'Reporte Kardex',
            subtitle: 'Historial de entradas y salidas',
            metaLine: String(filtros.join(' | ')),
        });
        const body = items.map((k) => {
            const producto = k.producto?.nombre
                ? `${k.producto?.codigo ? `${k.producto.codigo} — ` : ''}${k.producto.nombre}`
                : (productoLabelById.get(k.id_producto) ?? k.id_producto);
            return [
                new Date(k.fecha).toLocaleString(),
                bodegaLabelById.get(k.id_bodega) ?? k.id_bodega,
                producto,
                k.tipo,
                String(k.cantidad),
                String(k.saldo),
                k.movimiento?.codigo ?? '—',
                k.descripcion ?? '—',
            ];
        });
        autoTable(doc, {
            startY: template.tableStartY,
            ...template.tableDefaults,
            head: [["Fecha", "Bodega", "Producto", "Tipo", "Cantidad", "Saldo", "Movimiento", "Obs."]],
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
                0: { cellWidth: 105 },
                1: { cellWidth: 135 },
                2: { cellWidth: 190 },
                3: { cellWidth: 50 },
                4: { halign: 'right', cellWidth: 55 },
                5: { halign: 'right', cellWidth: 55 },
                6: { cellWidth: 85 },
                7: { cellWidth: 103, overflow: 'ellipsize' },
            },
        });
        template.finalize();
        doc.save(`kardex_${new Date().toISOString().slice(0, 10)}.pdf`);
    };
    return (<div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="m-0">Kardex</h3>
        <button className="btn btn-outline-primary" onClick={exportPdf} disabled={loading || items.length === 0}>
          Imprimir PDF
        </button>
      </div>

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-12 col-md-5">
              <label className="form-label">Producto</label>
              <select className="form-select" value={idProducto} onChange={(e) => setIdProducto(e.target.value)}>
                <option value="">Todos</option>
                {productos.map((p) => (<option key={p.id_producto} value={p.id_producto}>
                    {p.codigo ? `${p.codigo} — ` : ''}{p.nombre}
                  </option>))}
              </select>
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label">Bodega</label>
              <select className="form-select" value={idBodega} onChange={(e) => setIdBodega(e.target.value)}>
                <option value="">Todas</option>
                {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                    {(b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '')}{b.nombre}
                  </option>))}
              </select>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value as any)}>
                <option value="">Todos</option>
                <option value="entrada">Entrada</option>
                <option value="salida">Salida</option>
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
            setIdProducto('');
            setIdBodega('');
            setTipo('');
            setDesde('');
            setHasta('');
        }}>
                Limpiar
              </button>
            </div>
          </div>
          <div className="form-text">El filtro se aplica en el backend (query params).</div>
        </div>
      </div>

      {error && <Alert kind="danger">{error}</Alert>}
      {loading ? (<Loader />) : (<div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Bodega</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th className="text-end">Cantidad</th>
                <th className="text-end">Saldo</th>
                <th>Movimiento</th>
                <th>Obs.</th>
              </tr>
            </thead>
            <tbody>
              {items.map((k) => (<tr key={k.id_kardex}>
                  <td>{new Date(k.fecha).toLocaleString()}</td>
                  <td>{bodegaLabelById.get(k.id_bodega) ?? k.id_bodega}</td>
                  <td>{(k.producto?.codigo ? `${k.producto.codigo} — ` : '')}{k.producto?.nombre ?? (productoLabelById.get(k.id_producto) ?? k.id_producto)}</td>
                  <td>{k.tipo}</td>
                  <td className="text-end">{k.cantidad}</td>
                  <td className="text-end">{k.saldo}</td>
                  <td>{k.movimiento?.codigo ?? '—'}</td>
                  <td>{k.descripcion || '—'}</td>
                </tr>))}
              {items.length === 0 && (<tr>
                  <td colSpan={8} className="text-center text-body-secondary py-4">
                    Sin registros
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>)}
    </div>);
}
