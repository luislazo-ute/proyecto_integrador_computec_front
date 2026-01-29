import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type RutaEntrega = {
    id_ruta: string;
    nombre_ruta: string;
    fecha_programada: string;
    estado: string;
};
export default function RutaEntregaList() {
    const location = useLocation();
    const navigate = useNavigate();
    const [rows, setRows] = useState<RutaEntrega[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [msg, setMsg] = useState<string | null>(null);
    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await api.get<RutaEntrega[]>('/ruta-entrega');
            setRows(data);
        }
        catch (e: any) {
            setError(e?.response?.data?.message ?? 'No se pudo cargar rutas.');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        load();
    }, []);
    useEffect(() => {
        const flash = (location.state as any)?.flash;
        if (flash?.kind === 'success' && typeof flash?.message === 'string') {
            setMsg(flash.message);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, []);
    if (loading)
        return <Loader />;
    return (<div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="m-0">Rutas de Entrega</h5>
        <Link className="btn btn-primary" to="/admin/rutas/nuevo">
          + Nueva ruta
        </Link>
      </div>
      <div className="card-body">
        {(error || msg) && (<Alert kind={error ? 'danger' : 'success'} onClose={() => { setError(null); setMsg(null); }}>
            {error ?? msg}
          </Alert>)}
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Ruta</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th style={{ width: 160 }}/>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (<tr key={r.id_ruta}>
                  <td>{r.nombre_ruta}</td>
                  <td>{new Date(r.fecha_programada).toLocaleDateString()}</td>
                  <td><span className="badge text-bg-secondary">{r.estado}</span></td>
                  <td>
                    <Link className="btn btn-sm btn-outline-primary" to={`/admin/rutas/${r.id_ruta}`}>
                      Ver / gestionar
                    </Link>
                  </td>
                </tr>))}
              {rows.length === 0 && (<tr>
                  <td colSpan={4} className="text-center text-body-secondary py-4">
                    Sin rutas.
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>);
}
