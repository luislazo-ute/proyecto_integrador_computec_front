import type { Role } from '../types';

// ⚠️ Si vuelves a ejecutar el seed y cambian los IDs, actualiza estos valores.
export const ROLE_IDS: Record<Role, string> = {
  ADMIN: 'f1c5c8b0-3ece-4539-9158-37a93fea5df9',
  BODEGA: '8b3815fb-aeba-4471-ac50-6dc0c32d7ed1',
  LOGISTICA: '47af9e0d-cd45-486e-9d15-03a7ab0b789a',
};

export function roleFromId(roleId: string | null | undefined): Role | null {
  if (!roleId) return null;
  for (const [name, id] of Object.entries(ROLE_IDS)) {
    if (id === roleId) return name as Role;
  }
  return null;
}

export function normalizeRoleClaim(rolClaim: string | null | undefined): {
  role: Role | null;
  roleId: string | null;
} {
  if (!rolClaim) return { role: null, roleId: null };

  const maybeName = rolClaim.toUpperCase();
  if (maybeName === 'ADMIN' || maybeName === 'BODEGA' || maybeName === 'LOGISTICA') {
    return { role: maybeName as Role, roleId: null };
  }

  // Si viene como ID, intentamos mapearlo a nombre.
  const fromId = roleFromId(rolClaim);
  return { role: fromId, roleId: fromId ? null : rolClaim };
}
