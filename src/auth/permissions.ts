import type { Role } from '../types';
export type ModuleKey = 'BODEGA' | 'CATEGORIA' | 'PRODUCTO' | 'MOVIMIENTO' | 'KARDEX' | 'TRANSPORTE' | 'CONDUCTOR' | 'RUTA_ENTREGA' | 'GUIA_REMISION' | 'USUARIO' | 'ROL';
export type ActionKey = 'read' | 'create' | 'update' | 'delete' | 'state';
const ALL: ActionKey[] = ['read', 'create', 'update', 'delete', 'state'];
const RBAC: Record<Role, Record<ModuleKey, ActionKey[]>> = {
    ADMIN: {
        BODEGA: ALL,
        CATEGORIA: ALL,
        PRODUCTO: ALL,
        MOVIMIENTO: ALL,
        KARDEX: ALL,
        TRANSPORTE: ALL,
        CONDUCTOR: ALL,
        RUTA_ENTREGA: ALL,
        GUIA_REMISION: ALL,
        USUARIO: ALL,
        ROL: ALL,
    },
    BODEGA: {
        BODEGA: ['read', 'create', 'update', 'delete'],
        CATEGORIA: ['read', 'create', 'update', 'delete'],
        PRODUCTO: ['read', 'create', 'update', 'delete'],
        MOVIMIENTO: ['read', 'create'],
        KARDEX: ['read'],
        TRANSPORTE: [],
        CONDUCTOR: [],
        RUTA_ENTREGA: [],
        GUIA_REMISION: [],
        USUARIO: [],
        ROL: [],
    },
    LOGISTICA: {
        BODEGA: [],
        CATEGORIA: [],
        PRODUCTO: [],
        MOVIMIENTO: [],
        KARDEX: [],
        TRANSPORTE: ['read', 'create', 'update', 'delete'],
        CONDUCTOR: ['read', 'create', 'update', 'delete'],
        RUTA_ENTREGA: ['read', 'create', 'update', 'state'],
        GUIA_REMISION: ['read', 'create', 'update', 'state'],
        USUARIO: [],
        ROL: [],
    },
};
export function canSee(role: Role | null | undefined, module: ModuleKey): boolean {
    if (!role)
        return false;
    return (RBAC[role]?.[module] || []).length > 0;
}
export function canDo(role: Role | null | undefined, module: ModuleKey, action: ActionKey): boolean {
    if (!role)
        return false;
    return (RBAC[role]?.[module] || []).includes(action);
}
