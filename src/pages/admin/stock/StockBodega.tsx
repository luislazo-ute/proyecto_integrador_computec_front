import { useEffect, useMemo, useState } from 'react';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { createReportTemplate } from '../../../lib/pdf/reportTemplate';
import type { Producto } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
type Bodega = {
    id_bodega: string;
    nombre: string;
    numero?: number | null;
    ubicacion?: string | null;
};
type StockRow = {
    id_producto: string;
    stock: number;
};
function bodegaLabel(b: Bodega) {
    const prefix = b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '';
    return `${prefix}${b.nombre}`;
}
function safeFilePart(raw: string) {
    return String(raw ?? '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_\-]+/g, '')
        .slice(0, 60);
}
export default function StockBodega() {
    const { role, bodegaId } = useAuth();
    const [bodegas, setBodegas] = useState<Bodega[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [selectedBodega, setSelectedBodega] = useState<string>('');
    const [rows, setRows] = useState<StockRow[]>([]);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingStock, setLoadingStock] = useState(false);
    const [error, setError] = useState<string | null>(null);
    useEffect(() => {
        const loadBase = async () => {
            setLoading(true);
            setError(null);
            try {
                const [bRes, pRes] = await Promise.all([
                    api.get<Bodega[]>('/bodega'),
                    api.get<Producto[]>('/producto'),
                ]);
                setBodegas(bRes.data ?? []);
                setProductos(pRes.data ?? []);
            }
            catch (e: any) {
                setError(e?.response?.data?.message ?? 'No se pudo cargar bodegas/productos');
            }
            finally {
                setLoading(false);
            }
        };
        void loadBase();
    }, []);
    useEffect(() => {
        if (selectedBodega)
            return;
        if (role === 'BODEGA' && bodegaId) {
            setSelectedBodega(bodegaId);
            return;
        }
        if (bodegas.length > 0) {
            setSelectedBodega(bodegas[0].id_bodega);
        }
    }, [bodegas, bodegaId, role, selectedBodega]);
    useEffect(() => {
        if (!selectedBodega)
            return;
        const loadStock = async () => {
            setLoadingStock(true);
            setError(null);
            try {
                const { data } = await api.get<StockRow[]>(`/stock-bodega/${selectedBodega}`);
                setRows(data ?? []);
            }
            catch (e: any) {
                setRows([]);
                setError(e?.response?.data?.message ?? 'No se pudo cargar el stock de la bodega');
            }
            finally {
                setLoadingStock(false);
            }
        };
        void loadStock();
    }, [selectedBodega]);
    const bodegaById = useMemo(() => new Map(bodegas.map((b) => [b.id_bodega, b])), [bodegas]);
    const stockByProducto = useMemo(() => {
        const m: Record<string, number> = {};
        for (const r of rows)
            m[r.id_producto] = Number(r.stock ?? 0);
        return m;
    }, [rows]);
    const filtered = useMemo(() => {
        const t = q.trim().toLowerCase();
        const list = productos.map((p) => ({
            ...p,
            stock_bodega: stockByProducto[p.id_producto] ?? 0,
        }));
        if (!t)
            return list;
        return list.filter((p) => {
            return [p.codigo, p.nombre, p.descripcion, p.categoria?.nombre]
                .some((v) => (v ?? '').toString().toLowerCase().includes(t));
        });
    }, [productos, q, stockByProducto]);
    const totalBodega = useMemo(() => {
        return filtered.reduce((acc, p) => acc + Number((p as any).stock_bodega ?? 0), 0);
    }, [filtered]);
    const selectedBodegaObj = selectedBodega ? bodegaById.get(selectedBodega) : undefined;
    const selectedLabel = selectedBodegaObj ? bodegaLabel(selectedBodegaObj) : '';
    const canExport = !loading && !loadingStock && filtered.length > 0;
    const exportPdf = async () => {
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
        const meta = [
            selectedBodega ? `Bodega: ${selectedLabel || selectedBodega}` : null,
            q.trim() ? `Filtro: ${q.trim()}` : null,
            `Total en bodega: ${totalBodega}`,
        ].filter(Boolean);
        const template = await createReportTemplate(doc, {
            title: 'Stock por Bodega',
            subtitle: 'Consulta de stock distribuido por bodega',
            metaLine: meta.join(' | '),
        });
        const body = filtered.map((p) => [
            p.codigo,
            p.nombre,
            p.categoria?.nombre ?? '—',
            String((p as any).stock_bodega ?? 0),
            String(p.stock_actual ?? 0),
        ]);
        autoTable(doc, {
            startY: template.tableStartY,
            ...template.tableDefaults,
            head: [["Código", "Producto", "Categoría", "Stock (bodega)", "Stock total"]],
            body,
            styles: { ...template.tableDefaults.styles, fontSize: 9, cellPadding: 4, overflow: 'ellipsize' },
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
                1: { cellWidth: 220 },
                2: { cellWidth: 120 },
                3: { halign: 'right', cellWidth: 85 },
                4: { halign: 'right', cellWidth: 75 },
            },
        });
        template.finalize();
        const stamp = new Date().toISOString().slice(0, 10);
        const bodegaPart = safeFilePart(selectedLabel || selectedBodega || 'bodega');
        doc.save(`stock_bodega_${bodegaPart}_${stamp}.pdf`);
    };
    const exportExcel = async () => {
        const XLSX = await import('xlsx');
        const data = filtered.map((p) => ({
            Codigo: p.codigo,
            Producto: p.nombre,
            Categoria: p.categoria?.nombre ?? '',
            Stock_Bodega: Number((p as any).stock_bodega ?? 0),
            Stock_Total: Number(p.stock_actual ?? 0),
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        ws['!cols'] = [{ wch: 14 }, { wch: 40 }, { wch: 22 }, { wch: 14 }, { wch: 12 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Stock');
        const stamp = new Date().toISOString().slice(0, 10);
        const bodegaPart = safeFilePart(selectedLabel || selectedBodega || 'bodega');
        XLSX.writeFile(wb, `stock_bodega_${bodegaPart}_${stamp}.xlsx`);
    };
    return (<div style={{ maxWidth: 1100 }}>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="h4 fw-semibold mb-1">Stock por Bodega</h1>
          <div className="text-body-secondary">Consulta el stock distribuido por cada bodega.</div>
        </div>
        <div className="d-flex flex-column align-items-end gap-2">
          <div className="text-end">
            <div className="small text-body-secondary">Total en bodega</div>
            <div className="h5 m-0">{totalBodega}</div>
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary btn-sm" onClick={exportPdf} disabled={!canExport}>
              Descargar PDF
            </button>
            <button className="btn btn-outline-success btn-sm" onClick={exportExcel} disabled={!canExport}>
              Descargar Excel
            </button>
          </div>
        </div>
      </div>

      {error && (<Alert kind="danger" onClose={() => setError(null)}>
          {error}
        </Alert>)}

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (<Loader label="Cargando..."/>) : (<>
              <div className="row g-2 mb-3 align-items-end">
                <div className="col-12 col-md-5">
                  <label className="form-label">Bodega</label>
                  {role === 'BODEGA' ? (<input className="form-control" value={selectedLabel || selectedBodega} readOnly/>) : (<select className="form-select" value={selectedBodega} onChange={(e) => setSelectedBodega(e.target.value)}>
                      {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                          {bodegaLabel(b)}
                        </option>))}
                    </select>)}
                </div>

                <div className="col-12 col-md-7">
                  <label className="form-label">Buscar</label>
                  <input className="form-control" placeholder="Código, nombre, categoría..." value={q} onChange={(e) => setQ(e.target.value)}/>
                </div>
              </div>

              {loadingStock ? (<Loader label="Cargando stock..."/>) : (<div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead>
                      <tr>
                        <th style={{ width: 120 }}>Código</th>
                        <th>Producto</th>
                        <th className="text-end" style={{ width: 140 }}>Stock (bodega)</th>
                        <th className="text-end" style={{ width: 140 }}>Stock total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => (<tr key={p.id_producto}>
                          <td className="fw-semibold">{p.codigo}</td>
                          <td>
                            <div className="fw-semibold">{p.nombre}</div>
                            <div className="text-body-secondary small">{p.categoria?.nombre ?? '—'}</div>
                          </td>
                          <td className="text-end">{(p as any).stock_bodega}</td>
                          <td className="text-end">{p.stock_actual}</td>
                        </tr>))}
                      {filtered.length === 0 && (<tr>
                          <td colSpan={4} className="text-center text-body-secondary py-4">
                            Sin resultados.
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>)}
            </>)}
        </div>
      </div>
    </div>);
}
