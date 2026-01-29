export type Role = 'ADMIN' | 'BODEGA' | 'LOGISTICA';
export type Categoria = {
    id_categoria: string;
    nombre: string;
    descripcion?: string | null;
};
export type Producto = {
    id_producto: string;
    id_categoria: string;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
    precio_compra: number;
    precio_venta: number;
    stock_actual: number;
    peso: number;
    tipo_unidad: string;
    unidad_embalaje: string;
    estado: boolean;
    imagen: string | null;
    categoria?: Categoria;
};
export type Transporte = {
    id_transporte: string;
    placa: string;
    tipo_vehiculo: string;
    capacidad: number;
    estado: string;
};
export type Permission = 'categoria:read' | 'categoria:create' | 'categoria:update' | 'categoria:delete' | 'producto:read' | 'producto:create' | 'producto:update' | 'producto:delete' | 'transporte:read' | 'transporte:create' | 'transporte:update' | 'transporte:delete' | 'movimiento:read' | 'movimiento:create' | 'movimiento:detail' | 'stock:read:all' | 'stock:read:own' | 'kardex:read';
export const ROLE_PERMISSIONS: Record<Role, Set<Permission>> = {
    ADMIN: new Set([
        'categoria:read', 'categoria:create', 'categoria:update', 'categoria:delete',
        'producto:read', 'producto:create', 'producto:update', 'producto:delete',
        'transporte:read', 'transporte:create', 'transporte:update', 'transporte:delete',
        'movimiento:read', 'movimiento:create', 'movimiento:detail', 'stock:read:all', 'kardex:read',
    ]),
    BODEGA: new Set([
        'categoria:read', 'categoria:create', 'categoria:update',
        'producto:read', 'producto:create', 'producto:update',
        'transporte:read',
        'movimiento:read', 'movimiento:create', 'movimiento:detail', 'stock:read:own', 'kardex:read',
    ]),
    LOGISTICA: new Set([
        'transporte:read', 'transporte:create', 'transporte:update',
        'movimiento:read', 'kardex:read',
    ]),
};
export function can(role: Role | null | undefined, perm: Permission) {
    if (!role)
        return false;
    return ROLE_PERMISSIONS[role]?.has(perm) ?? false;
}
