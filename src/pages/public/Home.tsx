import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
export default function Home() {
    const { token } = useAuth();
    const [statsLoading, setStatsLoading] = useState(false);
    const [statsError, setStatsError] = useState<string | null>(null);
    const [productosCount, setProductosCount] = useState<number | null>(null);
    const [rutasCount, setRutasCount] = useState<number | null>(null);
    const [reportesCount, setReportesCount] = useState<number | null>(null);
    useEffect(() => {
        let cancelled = false;
        const loadStats = async () => {
            if (!token) {
                setStatsLoading(false);
                setStatsError(null);
                setProductosCount(null);
                setRutasCount(null);
                setReportesCount(null);
                return;
            }
            setStatsLoading(true);
            setStatsError(null);
            const safeCount = async (path: string) => {
                try {
                    const { data } = await api.get<any>(path);
                    return Array.isArray(data) ? data.length : 0;
                }
                catch (e: any) {
                    const status = e?.response?.status;
                    if (status === 401 || status === 403)
                        return null;
                    throw e;
                }
            };
            try {
                const [prod, rutas, reps] = await Promise.all([
                    safeCount('/producto'),
                    safeCount('/ruta-entrega'),
                    safeCount('/movimiento-inventario'),
                ]);
                if (cancelled)
                    return;
                setProductosCount(prod);
                setRutasCount(rutas);
                setReportesCount(reps);
            }
            catch {
                if (cancelled)
                    return;
                setStatsError('No se pudieron cargar las estadísticas.');
            }
            finally {
                if (!cancelled)
                    setStatsLoading(false);
            }
        };
        void loadStats();
        return () => {
            cancelled = true;
        };
    }, [token]);
    const statValue = (val: number | null) => {
        if (statsLoading)
            return '…';
        if (val === null)
            return '—';
        return val.toLocaleString();
    };
    return (<div className="container py-5">
      <section className="public-hero">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-lg-7">
            <div className="public-hero-kicker mb-3">
              <i className="bi bi-stars"/> Plataforma institucional
            </div>

            <h1 className="public-hero-title display-4 mb-3">Sistema de Inventario y Logística – Computec</h1>
            <p className="public-hero-subtitle fs-5 mb-4">
              Gestión eficiente de recursos tecnológicos. Centraliza procesos, optimiza inventario y mejora la trazabilidad institucional.
            </p>

            <div className="public-hero-cta d-flex gap-2 flex-wrap">
              <Link to={token ? '/admin' : '/login'} className="btn btn-light">
                Acceder al sistema
              </Link>
              <Link to="/sobre" className="btn btn-outline-light">
                Ver guía / Sobre la app
              </Link>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="row g-3">
              <div className="col-12">
                <div className="public-stat p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="public-stat-label">Productos</div>
                      <div className="public-stat-value">{statValue(productosCount)}</div>
                      {!token && <small className="text-body-secondary">Inicia sesión para ver</small>}
                    </div>
                    <div className="fs-3 text-primary">
                      <i className="bi bi-box-seam"/>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-12">
                <div className="public-stat p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="public-stat-label">Rutas</div>
                      <div className="public-stat-value">{statValue(rutasCount)}</div>
                      {token && rutasCount === null && <small className="text-body-secondary">Sin permisos</small>}
                      {!token && <small className="text-body-secondary">Inicia sesión para ver</small>}
                    </div>
                    <div className="fs-3 text-success">
                      <i className="bi bi-signpost-split"/>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-12">
                <div className="public-stat p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="public-stat-label">Reportes (Movimientos)</div>
                      <div className="public-stat-value">{statValue(reportesCount)}</div>
                      {token && reportesCount === null && <small className="text-body-secondary">Sin permisos</small>}
                      {!token && <small className="text-body-secondary">Inicia sesión para ver</small>}
                    </div>
                    <div className="fs-3 text-warning">
                      <i className="bi bi-graph-up"/>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {statsError && (<div className="mt-3">
                <small className="text-warning">{statsError}</small>
              </div>)}
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="h4 fw-semibold mb-3">Módulos principales</h2>
        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <div className="module-card module-inventario">
              <div className="module-card-body">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <i className="bi bi-boxes fs-4"/>
                  <div className="module-card-title h5 mb-0">Inventario</div>
                </div>
                <p className="mb-3" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Control de activos, entradas/salidas, kardex y auditoría.
                </p>
                <Link to={token ? '/admin/kardex' : '/login'} className="btn btn-light btn-sm">
                  Gestionar inventario →
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="module-card module-logistica">
              <div className="module-card-body">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <i className="bi bi-truck-front fs-4"/>
                  <div className="module-card-title h5 mb-0">Logística</div>
                </div>
                <p className="mb-3" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Guías de remisión, rutas, transportes y seguimiento.
                </p>
                <Link to={token ? '/admin/guias' : '/login'} className="btn btn-light btn-sm">
                  Planificar ruta →
                </Link>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="module-card module-reportes">
              <div className="module-card-body">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <i className="bi bi-file-earmark-bar-graph fs-4"/>
                  <div className="module-card-title h5 mb-0">Reportes</div>
                </div>
                <p className="mb-3" style={{ color: 'rgba(255,255,255,0.82)' }}>
                  Informes y exportaciones para apoyar decisiones.
                </p>
                <Link to={token ? '/admin/movimientos' : '/login'} className="btn btn-light btn-sm">
                  Generar informe →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>);
}
