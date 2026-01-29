import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import { createReportTemplate } from '../../../lib/pdf/reportTemplate';
type Guia = {
    id_guia: string;
    numero_guia: string;
    fecha_emision: string;
    estado: string;
    peso_total?: number;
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
export default function GuiaRemisionList() {
    const location = useLocation();
    const navigate = useNavigate();
    const [data, setData] = useState<Guia[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [numero, setNumero] = useState('');
    const [estado, setEstado] = useState<'emitida' | 'en transito' | 'finalizada' | ''>('');
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    async function load() {
        setLoading(true);
        setError(null);
        try {
            const params: any = {
                numero: numero.trim() || undefined,
                estado: estado || undefined,
                fecha_inicio: desde ? startOfDayIso(desde) : undefined,
                fecha_fin: hasta ? endOfDayIso(hasta) : undefined,
            };
            const res = await api.get('/guia-remision', { params });
            setData(res.data ?? []);
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudieron cargar las guías');
        }
        finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        load();
    }, [numero, estado, desde, hasta]);
    useEffect(() => {
        const flash = (location.state as any)?.flash;
        if (flash?.kind === 'success' && typeof flash?.message === 'string') {
            setMsg(flash.message);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, []);
    const exportPdf = async () => {
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
        const filtros = [
            numero.trim() ? `Número: ${numero.trim()}` : 'Número: Todos',
            estado ? `Estado: ${estado}` : 'Estado: Todos',
            desde ? `Desde: ${desde}` : null,
            hasta ? `Hasta: ${hasta}` : null,
        ].filter(Boolean);
        const template = await createReportTemplate(doc, {
            title: 'Reporte de Guías de Remisión',
            subtitle: 'Listado de guías',
            metaLine: String(filtros.join(' | ')),
        });
        const body = (data ?? []).map((g) => [
            g.numero_guia,
            new Date(g.fecha_emision).toLocaleString(),
            g.estado,
            g.peso_total != null ? String(g.peso_total) : '—',
        ]);
        autoTable(doc, {
            startY: template.tableStartY,
            ...template.tableDefaults,
            head: [["Número", "Fecha emisión", "Estado", "Peso total (kg)"]],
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
                0: { cellWidth: 170 },
                1: { cellWidth: 170 },
                2: { cellWidth: 120 },
                3: { halign: 'right', cellWidth: 110 },
            },
        });
        template.finalize();
        doc.save(`guias_${new Date().toISOString().slice(0, 10)}.pdf`);
    };
    return (<div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Guías de Remisión</h5>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-primary btn-sm" onClick={exportPdf} disabled={loading || data.length === 0}>
            Imprimir PDF
          </button>
          <Link className="btn btn-primary btn-sm" to="/admin/guias/nuevo">
            <i className="bi bi-plus-lg me-1"/> Nueva guía
          </Link>
        </div>
      </div>
      <div className="card-body">
        <div className="row g-2 mb-3">
          <div className="col-12 col-md-4">
            <label className="form-label">Número</label>
            <input className="form-control" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="GR-20250101-000001"/>
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label">Estado</label>
            <select className="form-select" value={estado} onChange={(e) => setEstado(e.target.value as any)}>
              <option value="">Todos</option>
              <option value="emitida">Emitida</option>
              <option value="en transito">En tránsito</option>
              <option value="finalizada">Finalizada</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Desde</label>
            <input type="date" className="form-control" value={desde} onChange={(e) => setDesde(e.target.value)}/>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Hasta</label>
            <input type="date" className="form-control" value={hasta} onChange={(e) => setHasta(e.target.value)}/>
          </div>
          <div className="col-12 col-md-1 d-flex align-items-end">
            <button className="btn btn-outline-secondary w-100" type="button" onClick={() => {
            setNumero('');
            setEstado('');
            setDesde('');
            setHasta('');
        }}>
              Limpiar
            </button>
          </div>
        </div>

        {loading && <Loader />}
        {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
            {error ?? msg}
          </Alert>)}

        {!loading && !error && (<div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th className="text-end">Peso</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data.map((g) => (<tr key={g.id_guia}>
                    <td>{g.numero_guia}</td>
                    <td>{new Date(g.fecha_emision).toLocaleDateString()}</td>
                    <td>{g.estado}</td>
                    <td className="text-end">{g.peso_total ?? 0}</td>
                    <td className="text-end">
                      <Link className="btn btn-outline-secondary btn-sm" to={`/admin/guias/${g.id_guia}`}>
                        Ver / Gestionar
                      </Link>
                    </td>
                  </tr>))}
                {data.length === 0 && (<tr>
                    <td colSpan={5} className="text-center text-body-secondary py-4">
                      No hay guías registradas
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>)}
      </div>
    </div>);
}
