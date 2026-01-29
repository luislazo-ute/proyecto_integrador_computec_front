import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canSee } from '../auth/permissions';
export default function AdminIndexRedirect() {
    const { role } = useAuth();
    const candidates: Array<{
        key: Parameters<typeof canSee>[1];
        to: string;
    }> = [
        { key: 'BODEGA', to: '/admin/bodegas' },
        { key: 'CATEGORIA', to: '/admin/categorias' },
        { key: 'PRODUCTO', to: '/admin/productos' },
        { key: 'MOVIMIENTO', to: '/admin/movimientos' },
        { key: 'KARDEX', to: '/admin/kardex' },
        { key: 'TRANSPORTE', to: '/admin/transportes' },
        { key: 'CONDUCTOR', to: '/admin/conductores' },
        { key: 'RUTA_ENTREGA', to: '/admin/rutas' },
        { key: 'GUIA_REMISION', to: '/admin/guias' },
        { key: 'USUARIO', to: '/admin/usuarios' },
        { key: 'ROL', to: '/admin/roles' },
    ];
    const target = candidates.find((c) => canSee(role, c.key))?.to;
    return <Navigate to={target ?? '/forbidden'} replace/>;
}
