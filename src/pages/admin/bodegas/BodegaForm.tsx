import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/Alert';
import Loader from '../../../components/Loader';
import { api } from '../../../lib/api';
type Bodega = {
    id_bodega: string;
    nombre: string;
    ubicacion: string;
    responsable?: string | null;
};
type ResponsableItem = {
    _id: string;
    nombre: string;
    username: string;
    rol?: string | null;
};
function errorToText(e: any): string {
    const data = e?.response?.data;
    if (!data)
        return e?.message || 'Error';
    if (typeof data === 'string')
        return data;
    if (Array.isArray(data?.message))
        return data.message.join(' | ');
    if (typeof data?.message === 'string')
        return data.message;
    if (typeof data?.error === 'string')
        return data.error;
    try {
        return JSON.stringify(data);
    }
    catch {
        return 'Error';
    }
}
function normalizeResponsableId(input: string): string | undefined {
    const trimmed = (input ?? '').trim();
    if (!trimmed)
        return undefined;
    if (trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null')
        return undefined;
    const isMongoId = /^[a-f\d]{24}$/i.test(trimmed);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(trimmed);
    if (!isMongoId && !isUuid)
        return '__invalid__';
    return trimmed;
}
function isValidResponsableId(value: string | undefined | null): boolean {
    const v = String(value ?? '').trim();
    if (!v)
        return false;
    if (v.toLowerCase() === 'undefined' || v.toLowerCase() === 'null')
        return false;
    return (/^[a-f\d]{24}$/i.test(v) ||
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v));
}
export default function BodegaForm() {
    const { id } = useParams<{
        id: string;
    }>();
    const isNew = id === 'nuevo';
    const nav = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string>('');
    const [usersError, setUsersError] = useState<string>('');
    const [users, setUsers] = useState<ResponsableItem[]>([]);
    const [form, setForm] = useState({
        nombre: '',
        ubicacion: '',
        responsable: '',
    });
    const userLabelById = useMemo(() => {
        const map: Record<string, string> = {};
        for (const u of users) {
            const rol = u.rol ? ` - ${u.rol}` : '';
            map[u._id] = `${u.nombre} (${u.username})${rol}`;
        }
        return map;
    }, [users]);
    useEffect(() => {
        let alive = true;
        (async () => {
            setLoading(true);
            setError('');
            setUsersError('');
            try {
                try {
                    const r = await api.get<ResponsableItem[]>('/usuario/responsables');
                    const arr = Array.isArray(r.data) ? r.data : [];
                    const filtered = arr.filter((u) => isValidResponsableId((u as any)?._id));
                    const unique = Array.from(new Map(filtered.map((u) => [u._id, u])).values());
                    if (alive)
                        setUsers(unique);
                }
                catch (e: any) {
                    if (alive) {
                        setUsers([]);
                        setUsersError(errorToText(e));
                    }
                }
                if (!isNew && id) {
                    const r = await api.get<Bodega>(`/bodega/${id}`);
                    if (alive) {
                        const responsableValue = typeof r.data.responsable === 'string' ? r.data.responsable : '';
                        setForm({
                            nombre: r.data.nombre ?? '',
                            ubicacion: r.data.ubicacion ?? '',
                            responsable: responsableValue,
                        });
                    }
                }
            }
            catch (e: any) {
                if (alive)
                    setError(errorToText(e));
            }
            finally {
                if (alive)
                    setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, [id, isNew]);
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            const responsable = normalizeResponsableId(form.responsable);
            if (responsable === '__invalid__') {
                setError('Responsable debe ser un UUID o un ObjectId de Mongo.');
                return;
            }
            const payload = {
                nombre: form.nombre,
                ubicacion: form.ubicacion,
                ...(responsable ? { responsable } : {}),
            };
            if (isNew) {
                await api.post('/bodega', payload);
            }
            else {
                await api.put(`/bodega/${id}`, payload);
            }
            nav('/admin/bodegas', {
                state: {
                    flash: {
                        kind: 'success',
                        message: isNew
                            ? 'Se creó la bodega correctamente.'
                            : 'Se actualizó la bodega correctamente.',
                    },
                },
            });
        }
        catch (e: any) {
            setError(errorToText(e));
        }
        finally {
            setSaving(false);
        }
    };
    if (loading)
        return <Loader />;
    const canShowUserSelect = users.length > 0;
    return (<div className="card">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="card-title mb-0">{isNew ? 'Nueva bodega' : 'Editar bodega'}</h5>
          <button className="btn btn-outline-secondary" onClick={() => nav(-1)} type="button">
            Volver
          </button>
        </div>

        {error && <Alert kind="danger">{error}</Alert>}

        <form className="mt-3" onSubmit={onSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
              <input className="form-control" value={form.nombre} onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))} required/>
            </div>

            <div className="col-md-6">
              <label className="form-label">Ubicación</label>
              <input className="form-control" value={form.ubicacion} onChange={(e) => setForm((p) => ({ ...p, ubicacion: e.target.value }))} required/>
            </div>

            <div className="col-md-12">
              <label className="form-label">Responsable</label>

              {usersError && (<Alert kind="warning">
                  No se pudo cargar la lista de responsables. ({usersError})
                  <br />
                  Puedes dejarlo vacío por ahora.
                </Alert>)}

              {canShowUserSelect ? (<select className="form-select" value={form.responsable} onChange={(e) => setForm((p) => ({ ...p, responsable: e.target.value }))}>
                  <option value="">(Sin responsable)</option>
                  {users.map((u) => (<option key={u._id} value={u._id}>
                      {userLabelById[u._id]}
                    </option>))}
                </select>) : (<input className="form-control" value={form.responsable} onChange={(e) => setForm((p) => ({ ...p, responsable: e.target.value }))} placeholder="Opcional (id usuario)"/>)}

              <div className="form-text">
                Se listan usuarios activos con rol <strong>ADMIN</strong> o <strong>BODEGA</strong>.
              </div>
            </div>
          </div>

          <div className="mt-3 d-flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button className="btn btn-outline-secondary" type="button" onClick={() => nav('/admin/bodegas')}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>);
}
