import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
export default function RoleGate({ allow, children, }: {
    allow: Role[];
    children: React.ReactNode;
}) {
    const { role } = useAuth();
    if (!role || !allow.includes(role)) {
        return <Navigate to="/forbidden" replace/>;
    }
    return <>{children}</>;
}
