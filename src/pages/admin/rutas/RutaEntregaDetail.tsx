import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
import type { Producto } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
type Conductor = {
    id_conductor: string;
    numero?: number | null;
    nombre: string;
    telefono?: string | null;
    estado?: boolean;
};
type Responsable = {
    _id: string;
    nombre: string;
    username?: string;
    rol?: string | null;
};
type Bodega = {
    id_bodega: string;
    nombre: string;
    numero?: number | null;
};
type Movimiento = {
    id_movimiento: string;
    codigo: string;
    id_bodega_origen: string;
    id_bodega_destino: string;
    fecha_movimiento: string;
    observacion?: string | null;
    detalles?: Array<{
        id_producto: string;
        cantidad: number;
        producto?: {
            id_producto: string;
            nombre?: string | null;
            codigo?: string | null;
            peso?: number | null;
        };
    }>;
};
function bodegaLabel(b: Bodega) {
    const prefix = b.numero ? `BD-${String(b.numero).padStart(3, '0')} — ` : '';
    return `${prefix}${b.nombre}`;
}
function formatCon(numero?: number | null) {
    if (!numero || numero <= 0)
        return null;
    return `CON-${String(numero).padStart(3, '0')}`;
}
type RutaEntrega = {
    id_ruta: string;
    nombre_ruta: string;
    fecha_programada?: string | null;
    estado: string;
    id_bodega?: string | null;
    peso_total_carga?: number | null;
    id_conductor?: string | null;
    conductor?: Conductor | null;
    id_usuario_encargado?: string | null;
    encargado?: {
        _id: string;
        nombre?: string | null;
        username?: string | null;
    } | null;
    detalles?: Array<{
        id_detalle: string;
        direccion_entrega?: string | null;
        destinatario?: string | null;
        telefono?: string | null;
        id_producto?: string | null;
        cantidad?: number | null;
        peso_total?: number | null;
        estado?: string | null;
    }>;
};
export default function RutaEntregaDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { role, bodegaId } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const [route, setRoute] = useState<RutaEntrega | null>(null);
    const [conductores, setConductores] = useState<Conductor[]>([]);
    const [loadingConductores, setLoadingConductores] = useState(false);
    const [savingConductor, setSavingConductor] = useState(false);
    const [selectedConductorId, setSelectedConductorId] = useState('');
    const [responsables, setResponsables] = useState<Responsable[]>([]);
    const [loadingResponsables, setLoadingResponsables] = useState(false);
    const [savingResponsable, setSavingResponsable] = useState(false);
    const [selectedResponsableId, setSelectedResponsableId] = useState('');
    const [detalle, setDetalle] = useState({ direccion_entrega: '', destinatario: '', telefono: '' });
    const [bodegas, setBodegas] = useState<Bodega[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loadingBase, setLoadingBase] = useState(false);
    const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
    const [loadingMovs, setLoadingMovs] = useState(false);
    const [selectedMovimientoId, setSelectedMovimientoId] = useState('');
    const [carga, setCarga] = useState({
        id_producto: '',
        cantidad: 1,
        id_bodega_origen: '',
        id_bodega_destino: '',
    });
    const productoById = useMemo(() => {
        return new Map(productos.map((p) => [p.id_producto, p] as const));
    }, [productos]);
    const load = async () => {
        if (!id)
            return;
        try {
            setLoading(true);
            const { data } = await api.get(`/ruta-entrega/${id}`);
            setRoute(data);
            setSelectedConductorId(data?.id_conductor || '');
            setSelectedResponsableId(data?.id_usuario_encargado || '');
            setError(null);
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo cargar la ruta');
        }
        finally {
            setLoading(false);
        }
    };
    const loadBase = async () => {
        try {
            setLoadingBase(true);
            const [bRes, pRes] = await Promise.all([
                api.get<Bodega[]>('/bodega'),
                api.get<Producto[]>('/producto'),
            ]);
            setBodegas(bRes.data ?? []);
            setProductos(pRes.data ?? []);
        }
        catch (e: any) {
            setError((prev) => prev ?? (e?.response?.data?.message || 'No se pudo cargar bodegas/productos'));
        }
        finally {
            setLoadingBase(false);
        }
    };
    const loadMovimientos = async (idBodegaOrigen?: string | null) => {
        try {
            setLoadingMovs(true);
            const params: any = {};
            if (idBodegaOrigen)
                params.id_bodega_origen = idBodegaOrigen;
            const res = await api.get<Movimiento[]>('/movimiento-inventario', { params });
            setMovimientos(res.data ?? []);
        }
        catch (e: any) {
            setError((prev) => prev ?? (e?.response?.data?.message || 'No se pudo cargar movimientos'));
        }
        finally {
            setLoadingMovs(false);
        }
    };
    const loadConductores = async () => {
        try {
            setLoadingConductores(true);
            const { data } = await api.get<Conductor[]>('/conductor');
            const list = Array.isArray(data) ? data : [];
            setConductores(list);
        }
        catch (_e) {
            setConductores([]);
        }
        finally {
            setLoadingConductores(false);
        }
    };
    const loadResponsables = async () => {
        try {
            setLoadingResponsables(true);
            const { data } = await api.get<Responsable[]>('/usuario/responsables');
            setResponsables(Array.isArray(data) ? data : []);
        }
        catch (_e) {
            setResponsables([]);
        }
        finally {
            setLoadingResponsables(false);
        }
    };
    useEffect(() => {
        load();
    }, [id]);
    useEffect(() => {
        loadConductores();
        loadResponsables();
        loadBase();
    }, []);
    useEffect(() => {
        const idBodegaOrigen = (role === 'BODEGA' && bodegaId) ? bodegaId : (route?.id_bodega ?? null);
        if (idBodegaOrigen) {
            loadMovimientos(idBodegaOrigen);
        }
        else {
            loadMovimientos(undefined);
        }
    }, [route?.id_bodega, role, bodegaId]);
    useEffect(() => {
        const defaultBodega = (role === 'BODEGA' && bodegaId) ? bodegaId : (route?.id_bodega ?? bodegas[0]?.id_bodega ?? '');
        setCarga((s) => ({
            ...s,
            id_bodega_origen: s.id_bodega_origen || defaultBodega,
            id_bodega_destino: s.id_bodega_destino || defaultBodega,
            id_producto: s.id_producto || (productos[0]?.id_producto ?? ''),
        }));
    }, [route?.id_bodega, bodegas, productos, role, bodegaId]);
    const canAddDetalle = useMemo(() => {
        const st = route?.estado?.toUpperCase?.() || '';
        return st !== 'COMPLETADA' && st !== 'CANCELADA';
    }, [route]);
    const canEditRoute = useMemo(() => {
        const st = route?.estado?.toLowerCase?.() || '';
        return st === 'en proceso';
    }, [route]);
    const saveConductor = async () => {
        if (!id)
            return;
        if (!selectedConductorId) {
            setError('Selecciona un conductor');
            return;
        }
        try {
            setError(null);
            setMsg(null);
            setSavingConductor(true);
            await api.put(`/ruta-entrega/${id}`, {
                id_conductor: selectedConductorId,
            });
            setMsg('Conductor asignado correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo asignar el conductor');
        }
        finally {
            setSavingConductor(false);
        }
    };
    const saveResponsable = async () => {
        if (!id)
            return;
        if (!selectedResponsableId) {
            setError('Selecciona un encargado');
            return;
        }
        try {
            setError(null);
            setMsg(null);
            setSavingResponsable(true);
            await api.put(`/ruta-entrega/${id}`, {
                id_usuario_encargado: selectedResponsableId,
            });
            setMsg('Encargado asignado correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo asignar el encargado');
        }
        finally {
            setSavingResponsable(false);
        }
    };
    const addDetalle = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id)
            return;
        try {
            setError(null);
            setMsg(null);
            await api.post('/ruta-entrega/detalle', {
                id_ruta: id,
                direccion_entrega: detalle.direccion_entrega,
                destinatario: detalle.destinatario,
                telefono: detalle.telefono,
            });
            setDetalle({ direccion_entrega: '', destinatario: '', telefono: '' });
            setMsg('Detalle agregado correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo agregar el detalle');
        }
    };
    const addCarga = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id)
            return;
        try {
            setError(null);
            setMsg(null);
            await api.post('/ruta-entrega/detalle', {
                id_ruta: id,
                id_producto: carga.id_producto,
                cantidad: Number(carga.cantidad),
                id_bodega_origen: carga.id_bodega_origen,
                id_bodega_destino: carga.id_bodega_destino,
            });
            setCarga((s) => ({
                ...s,
                cantidad: 1,
            }));
            setMsg('Producto agregado a la ruta correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo agregar la carga (producto)');
        }
    };
    const importarMovimiento = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id)
            return;
        if (!selectedMovimientoId) {
            setError('Selecciona un movimiento');
            return;
        }
        try {
            setError(null);
            setMsg(null);
            await api.post(`/ruta-entrega/${id}/importar-movimiento`, {
                id_movimiento: selectedMovimientoId,
            });
            setSelectedMovimientoId('');
            setMsg('Movimiento importado correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || 'No se pudo importar el movimiento a la ruta');
        }
    };
    const changeState = async (action: 'confirmar' | 'finalizar') => {
        if (!id)
            return;
        try {
            setError(null);
            setMsg(null);
            await api.put(`/ruta-entrega/${id}/${action}`);
            setMsg(action === 'confirmar' ? 'Ruta confirmada correctamente.' : 'Ruta finalizada correctamente.');
            await load();
        }
        catch (e: any) {
            setError(e?.response?.data?.message || `No se pudo ${action} la ruta`);
        }
    };
    if (loading)
        return <Loader />;
    if (!route) {
        return (<div>
        <Alert kind="danger">{error || 'Ruta no encontrada'}</Alert>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/rutas')}>Volver</button>
      </div>);
    }
    return (<div className="card">
      <div className="card-body">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div>
            <h5 className="card-title mb-1">Ruta: {route.nombre_ruta}</h5>
            <div className="text-body-secondary small">
              Fecha: {route.fecha_programada ? new Date(route.fecha_programada).toLocaleString() : '—'}
            </div>
            <div className="mt-1"><span className="badge text-bg-secondary">{route.estado}</span></div>

            <div className="text-body-secondary small mt-1">
              Peso total ruta: {route.peso_total_carga != null ? Number(route.peso_total_carga).toFixed(2) : '0.00'} kg
            </div>

            <div className="mt-3">
              <label className="form-label small mb-1">Conductor</label>
              <div className="d-flex gap-2 align-items-center">
                <select className="form-select form-select-sm" value={selectedConductorId} onChange={(e) => setSelectedConductorId(e.target.value)} disabled={!canEditRoute || loadingConductores}>
                  <option value="">-- Selecciona un conductor --</option>
                  {conductores
            .filter((c) => c.estado !== false)
            .map((c) => (<option key={c.id_conductor} value={c.id_conductor}>
                        {(formatCon(c.numero) ?? c.id_conductor)} - {c.nombre}
                      </option>))}
                </select>
                <button className="btn btn-sm btn-primary" type="button" onClick={saveConductor} disabled={!canEditRoute || !selectedConductorId || savingConductor}>
                  {savingConductor ? 'Guardando…' : 'Asignar'}
                </button>
              </div>
              {route.conductor?.nombre && (<div className="text-body-secondary small mt-1">
                  Asignado: {route.conductor.nombre}
                </div>)}
              {!canEditRoute && (<div className="text-body-secondary small mt-1">
                  Solo se puede asignar conductor cuando la ruta está en "en proceso".
                </div>)}
            </div>

            <div className="mt-3">
              <label className="form-label small mb-1">Encargado</label>
              <div className="d-flex gap-2 align-items-center">
                <select className="form-select form-select-sm" value={selectedResponsableId} onChange={(e) => setSelectedResponsableId(e.target.value)} disabled={!canEditRoute || loadingResponsables}>
                  <option value="">-- Selecciona un encargado --</option>
                  {responsables.map((u) => (<option key={u._id} value={u._id}>
                      {u.nombre}{u.username ? ` (${u.username})` : ''}{u.rol ? ` - ${u.rol}` : ''}
                    </option>))}
                </select>
                <button className="btn btn-sm btn-primary" type="button" onClick={saveResponsable} disabled={!canEditRoute || !selectedResponsableId || savingResponsable}>
                  {savingResponsable ? 'Guardando…' : 'Asignar'}
                </button>
              </div>
              {!canEditRoute && (<div className="text-body-secondary small mt-1">
                  El encargado se asigna cuando la ruta está en "en proceso".
                </div>)}

              {route.encargado?.nombre && (<div className="text-body-secondary small mt-1">
                  Asignado: {route.encargado.nombre}
                  {route.encargado.username ? ` (${route.encargado.username})` : ''}
                </div>)}
            </div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/rutas')}>Volver</button>
            <button className="btn btn-outline-primary" onClick={() => changeState('confirmar')}>Confirmar</button>
            <button className="btn btn-outline-success" onClick={() => changeState('finalizar')}>Finalizar</button>
          </div>
        </div>

        {(error || msg) && (<div className="mt-3">
            <Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
              {error ?? msg}
            </Alert>
          </div>)}

        <hr />

        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <h6>Detalles</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Dirección</th>
                    <th>Destinatario</th>
                    <th>Teléfono</th>
                    <th>Producto</th>
                    <th className="text-end">Cantidad</th>
                    <th className="text-end">Peso (kg)</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {(route.detalles || []).map(d => (<tr key={d.id_detalle}>
                      <td>{d.direccion_entrega || '—'}</td>
                      <td>{d.destinatario || '—'}</td>
                      <td>{d.telefono || '—'}</td>
                      <td>
                        {d.id_producto
                ? (productoById.get(d.id_producto)?.nombre ?? d.id_producto)
                : '—'}
                      </td>
                      <td className="text-end">{d.cantidad != null ? String(d.cantidad) : '—'}</td>
                      <td className="text-end">{d.peso_total != null ? Number(d.peso_total).toFixed(2) : '0.00'}</td>
                      <td><span className="badge text-bg-light">{d.estado || 'pendiente'}</span></td>
                    </tr>))}
                  {(route.detalles || []).length === 0 && (<tr><td colSpan={7} className="text-body-secondary">Sin detalles aún</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <h6>Agregar detalle</h6>
            {!canAddDetalle && (<Alert kind="info">La ruta está finalizada, no se pueden agregar más detalles.</Alert>)}
            <form onSubmit={addDetalle}>
              <div className="mb-2">
                <label className="form-label">Dirección entrega</label>
                <input className="form-control" value={detalle.direccion_entrega} onChange={(e) => setDetalle(s => ({ ...s, direccion_entrega: e.target.value }))} required disabled={!canAddDetalle}/>
              </div>
              <div className="mb-2">
                <label className="form-label">Destinatario</label>
                <input className="form-control" value={detalle.destinatario} onChange={(e) => setDetalle(s => ({ ...s, destinatario: e.target.value }))} required disabled={!canAddDetalle}/>
              </div>
              <div className="mb-3">
                <label className="form-label">Teléfono</label>
                <input className="form-control" value={detalle.telefono} onChange={(e) => setDetalle(s => ({ ...s, telefono: e.target.value }))} required disabled={!canAddDetalle}/>
              </div>
              <button className="btn btn-primary" type="submit" disabled={!canAddDetalle}>Agregar</button>
            </form>

            <hr className="my-3"/>

            <h6>Cargar desde movimiento existente</h6>
            {!canEditRoute && (<Alert kind="info">Para importar un movimiento, la ruta debe estar en "en proceso".</Alert>)}

            <form onSubmit={importarMovimiento}>
              <div className="mb-2">
                <label className="form-label">Movimiento</label>
                <select className="form-select" value={selectedMovimientoId} onChange={(e) => setSelectedMovimientoId(e.target.value)} disabled={!canEditRoute || loadingMovs}>
                  <option value="">-- Selecciona un movimiento --</option>
                  {movimientos.map((m) => (<option key={m.id_movimiento} value={m.id_movimiento}>
                      {m.codigo} — {new Date(m.fecha_movimiento).toLocaleString()} — items: {(m.detalles?.length ?? 0)}
                    </option>))}
                </select>
                <div className="form-text">
                  Esto copiará los productos/cantidades del movimiento como carga de la ruta.
                </div>
              </div>

              <button className="btn btn-outline-success" type="submit" disabled={!canEditRoute || loadingMovs || !selectedMovimientoId}>
                Importar movimiento a ruta
              </button>
            </form>

            <hr className="my-3"/>

            <h6>Agregar carga (producto)</h6>
            {!canEditRoute && (<Alert kind="info">Para agregar productos, la ruta debe estar en "en proceso".</Alert>)}

            <form onSubmit={addCarga}>
              <div className="mb-2">
                <label className="form-label">Producto</label>
                <select className="form-select" value={carga.id_producto} onChange={(e) => setCarga((s) => ({ ...s, id_producto: e.target.value }))} disabled={!canEditRoute || loadingBase} required>
                  <option value="">-- Selecciona un producto --</option>
                  {productos.map((p) => (<option key={p.id_producto} value={p.id_producto}>
                      {p.codigo} — {p.nombre}
                    </option>))}
                </select>
              </div>

              <div className="row g-2">
                <div className="col-12 col-md-4">
                  <label className="form-label">Cantidad</label>
                  <input type="number" min={1} step={1} className="form-control" value={carga.cantidad} onChange={(e) => setCarga((s) => ({ ...s, cantidad: Number(e.target.value) }))} disabled={!canEditRoute} required/>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label">Bodega origen</label>
                  <select className="form-select" value={carga.id_bodega_origen} onChange={(e) => setCarga((s) => ({ ...s, id_bodega_origen: e.target.value }))} disabled={!canEditRoute || loadingBase} required>
                    <option value="">-- Selecciona --</option>
                    {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                        {bodegaLabel(b)}
                      </option>))}
                  </select>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label">Bodega destino</label>
                  <select className="form-select" value={carga.id_bodega_destino} onChange={(e) => setCarga((s) => ({ ...s, id_bodega_destino: e.target.value }))} disabled={!canEditRoute || loadingBase} required>
                    <option value="">-- Selecciona --</option>
                    {bodegas.map((b) => (<option key={b.id_bodega} value={b.id_bodega}>
                        {bodegaLabel(b)}
                      </option>))}
                  </select>
                </div>
              </div>

              <div className="mt-2">
                <button className="btn btn-success" type="submit" disabled={!canEditRoute || loadingBase}>
                  Agregar producto a ruta
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>);
}
