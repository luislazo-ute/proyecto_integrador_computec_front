import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { createReportTemplate } from '../../../lib/pdf/reportTemplate';
type Producto = {
    id_producto: string;
    codigo?: string;
    nombre: string;
    peso?: number;
};
type Guia = {
    id_guia: string;
    numero_guia: string;
    fecha_emision: string;
    punto_partida: string;
    punto_llegada: string;
    motivo_traslado: string;
    estado: string;
    peso_total?: number;
    ruta?: {
        origen?: string;
        destino?: string;
    };
    transporte?: {
        placa?: string;
        capacidad?: number;
        estado?: string;
    };
    conductor?: {
        nombre?: string;
    };
    detalles?: Array<{
        id_detalle_guia: string;
        id_producto: string;
        cantidad: number;
        peso_total?: number;
        observacion?: string | null;
        producto?: {
            codigo?: string;
            nombre?: string;
        };
    }>;
};
export default function GuiaRemisionDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [guia, setGuia] = useState<Guia | null>(null);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [detalle, setDetalle] = useState({ id_producto: '', cantidad: 1, observacion: '' });
    const canEdit = guia?.estado === 'emitida';
    const load = async () => {
        if (!id)
            return;
        setLoading(true);
        setErr(null);
        try {
            const res = await api.get(`/guia-remision/${id}`);
            setGuia(res.data);
        }
        catch (e: any) {
            setErr(e?.response?.data?.message || 'No se pudo cargar la guía');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
    }, [id]);
    useEffect(() => {
        (async () => {
            try {
                const res = await api.get<Producto[]>('/producto');
                setProductos(res.data ?? []);
            }
            catch {
            }
        })();
    }, []);
    const detalles = useMemo(() => guia?.detalles || [], [guia]);
    const productoLabelById = useMemo(() => {
        const m = new Map<string, string>();
        for (const p of productos)
            m.set(p.id_producto, `${p.codigo ? `${p.codigo} — ` : ''}${p.nombre}`);
        return m;
    }, [productos]);
    const exportPdf = async () => {
        if (!guia)
            return;
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
        const meta = [
            `Número: ${guia.numero_guia}`,
            `Fecha emisión: ${new Date(guia.fecha_emision).toLocaleString()}`,
            `Estado: ${guia.estado}`,
            `Salida: ${guia.punto_partida}`,
            `Llegada: ${guia.punto_llegada}`,
            `Motivo: ${guia.motivo_traslado}`,
            guia.transporte?.placa ? `Transporte: ${guia.transporte.placa}` : null,
            typeof guia.transporte?.capacidad === 'number' ? `Capacidad: ${guia.transporte.capacidad} kg` : null,
            typeof guia.peso_total === 'number' ? `Peso total: ${guia.peso_total} kg` : null,
        ].filter(Boolean);
        const template = await createReportTemplate(doc, {
            title: 'Guía de Remisión',
            subtitle: guia.numero_guia,
            metaLine: String(meta.join(' | ')),
        });
        const body = detalles.map((d) => {
            const label = d.producto?.nombre
                ? `${d.producto?.codigo ? `${d.producto.codigo} — ` : ''}${d.producto.nombre}`
                : (productoLabelById.get(d.id_producto) ?? d.id_producto);
            return [label, String(d.cantidad), d.peso_total != null ? String(d.peso_total) : '—', d.observacion ?? '—'];
        });
        autoTable(doc, {
            startY: template.tableStartY,
            ...template.tableDefaults,
            head: [["Producto", "Cantidad", "Peso (kg)", "Obs."]],
            body,
            styles: { ...template.tableDefaults.styles, fontSize: 9, cellPadding: 3, overflow: 'ellipsize' },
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
                0: { cellWidth: 280, overflow: 'ellipsize' },
                1: { halign: 'right', cellWidth: 60 },
                2: { halign: 'right', cellWidth: 70 },
                3: { cellWidth: 121, overflow: 'linebreak' },
            },
        });
        template.finalize();
        doc.save(`guia_${guia.numero_guia}.pdf`);
    };
    const addDetalle = async () => {
        if (!id)
            return;
        setErr(null);
        setMsg(null);
        try {
            await api.post('/guia-remision/detalle', {
                id_guia: id,
                id_producto: detalle.id_producto,
                cantidad: Number(detalle.cantidad),
                observacion: detalle.observacion?.trim() ? detalle.observacion.trim() : undefined,
            });
            setDetalle({ id_producto: '', cantidad: 1, observacion: '' });
            setMsg('Detalle agregado correctamente.');
            await load();
        }
        catch (e: any) {
            setErr(e?.response?.data?.message || 'No se pudo agregar el detalle');
        }
    };
    const enviar = async () => {
        if (!id)
            return;
        setErr(null);
        setMsg(null);
        try {
            await api.put(`/guia-remision/${id}/enviar`);
            setMsg('Guía enviada correctamente.');
            await load();
        }
        catch (e: any) {
            setErr(e?.response?.data?.message || 'No se pudo enviar');
        }
    };
    const finalizar = async () => {
        if (!id)
            return;
        setErr(null);
        setMsg(null);
        try {
            await api.put(`/guia-remision/${id}/finalizar`);
            setMsg('Guía finalizada correctamente.');
            await load();
        }
        catch (e: any) {
            setErr(e?.response?.data?.message || 'No se pudo finalizar');
        }
    };
    if (loading)
        return <Loader />;
    return (<div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h4 className="m-0">Guía de Remisión</h4>
          <div className="text-body-secondary">
            {guia?.numero_guia || id} • {guia?.estado}
          </div>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary" onClick={exportPdf} disabled={!guia}>
            Imprimir PDF
          </button>
          <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/guias')}>
            Volver
          </button>
        </div>
      </div>

      {(err || msg) && (<Alert kind={err ? 'danger' : 'success'} onClose={() => { setErr(null); setMsg(null); }}>
          {err ?? msg}
        </Alert>)}

      {guia && (<div className="card mb-3">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <div className="fw-semibold">Fecha</div>
                <div>{new Date(guia.fecha_emision).toLocaleDateString()}</div>
              </div>
              <div className="col-md-4">
                <div className="fw-semibold">Salida</div>
                <div>{guia.punto_partida}</div>
              </div>
              <div className="col-md-4">
                <div className="fw-semibold">Llegada</div>
                <div>{guia.punto_llegada}</div>
              </div>
              <div className="col-12">
                <div className="fw-semibold">Motivo</div>
                <div>{guia.motivo_traslado}</div>
              </div>
              <div className="col-md-6">
                <div className="fw-semibold">Transporte</div>
                <div>
                  {guia.transporte?.placa ?? '—'}
                  {typeof guia.transporte?.capacidad === 'number' ? ` • Capacidad: ${guia.transporte.capacidad} kg` : ''}
                </div>
              </div>
              <div className="col-md-6">
                <div className="fw-semibold">Peso total</div>
                <div>{guia.peso_total ?? 0} kg</div>
              </div>
            </div>

            <div className="mt-3 d-flex gap-2">
              <button className="btn btn-outline-primary" onClick={enviar} disabled={!guia || guia.estado !== 'emitida'}>
                Enviar
              </button>
              <button className="btn btn-outline-success" onClick={finalizar} disabled={!guia || guia.estado !== 'en transito'}>
                Finalizar
              </button>
            </div>
          </div>
        </div>)}

      <div className="card">
        <div className="card-header d-flex align-items-center justify-content-between">
          <div className="fw-semibold">Detalles</div>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Producto</th>
                  <th className="text-end">Cantidad</th>
                  <th className="text-end">Peso (kg)</th>
                  <th>Obs.</th>
                </tr>
              </thead>
              <tbody>
                {detalles.map((d, idx) => (<tr key={d.id_detalle_guia ?? idx}>
                    <td>{idx + 1}</td>
                    <td>{(d.producto?.codigo ? `${d.producto.codigo} — ` : '')}{d.producto?.nombre ?? (productoLabelById.get(d.id_producto) ?? d.id_producto)}</td>
                    <td className="text-end">{d.cantidad}</td>
                    <td className="text-end">{d.peso_total ?? '—'}</td>
                    <td>{d.observacion ?? '—'}</td>
                  </tr>))}
                {detalles.length === 0 && (<tr>
                    <td colSpan={5} className="text-center text-body-secondary py-4">
                      Sin detalles
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>

          <div className="border-top pt-3">
            <div className="row g-2 align-items-end">
              <div className="col-md-6">
                <label className="form-label">Producto</label>
                <select className="form-select" value={detalle.id_producto} onChange={(e) => setDetalle((s) => ({ ...s, id_producto: e.target.value }))} disabled={!canEdit}>
                  <option value="">Seleccione...</option>
                  {productos.map((p) => (<option key={p.id_producto} value={p.id_producto}>
                      {p.codigo ? `${p.codigo} — ` : ''}{p.nombre}
                    </option>))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Cantidad</label>
                <input className="form-control" type="number" min={1} step={1} value={detalle.cantidad} onChange={(e) => {
            const n = Number(e.target.value);
            setDetalle((s) => ({
                ...s,
                cantidad: Number.isFinite(n) ? Math.max(1, Math.trunc(n)) : 1,
            }));
        }} disabled={!canEdit}/>
              </div>
              <div className="col-md-3">
                <label className="form-label">Observación</label>
                <input className="form-control" value={detalle.observacion} onChange={(e) => setDetalle((s) => ({ ...s, observacion: e.target.value }))} disabled={!canEdit}/>
              </div>
              <div className="col-md-1">
                <button className="btn btn-primary w-100" onClick={addDetalle} disabled={!canEdit || !detalle.id_producto}>
                  Agregar
                </button>
              </div>
            </div>
            {!canEdit && (<div className="text-body-secondary small mt-2">Solo puedes agregar productos cuando la guía está en estado "emitida".</div>)}
          </div>
        </div>
      </div>
    </div>);
}
