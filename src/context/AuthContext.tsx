import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAuthToken } from '../lib/api';
import { decodeJwt, isJwtExpired } from '../lib/jwt';
import type { Role } from '../types';
import { roleFromId } from '../config/roles';

type AuthState = {
  token: string | null;
  username: string | null;
  userId: string | null;
  role: Role | null;
  bodegaId?: string | null;
};

type AuthContextValue = AuthState & {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const KEY = 'computec_token';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeRole(raw: any): Role | null {
  // Si viene como objeto { _id, nombre } o { name }
  if (raw && typeof raw === 'object') {
    raw = raw.nombre ?? raw.name ?? raw._id ?? raw.id ?? null;
  }

  if (!raw || typeof raw !== 'string') return null;

  const val = raw.toUpperCase().trim();

  // Si viene como nombre directo
  if (val === 'ADMIN' || val === 'BODEGA' || val === 'LOGISTICA') return val as Role;

  // Si viene como ID (uuid) -> mapear
  return roleFromId(raw);
}

function parseToken(token: string): AuthState {
  const payload: any = decodeJwt(token);

  // Busca el rol en varias keys comunes (por si el backend cambió el nombre del claim)
  const rawRole =
    payload?.rol ??
    payload?.role ??
    payload?.id_rol ??
    payload?.idRol ??
    payload?.rol_id ??
    payload?.roleId ??
    payload?.rolNombre ??
    payload?.roleName ??
    payload?.tipo_rol ??
    payload?.tipoRol ??
    null;

  const role = normalizeRole(rawRole);
  const bodegaId =
    payload?.id_bodega ??
    payload?.bodegaId ??
    payload?.idBodega ??
    null;

  return {
    token,
    username: payload?.username ?? payload?.user ?? payload?.login ?? payload?.email ?? null,
    userId: payload?.sub ?? payload?.userId ?? payload?.id ?? payload?._id ?? null,
    role,
    bodegaId,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    username: null,
    userId: null,
    role: null,
    bodegaId: null,
  });

  // Cargar token al iniciar
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved && !isJwtExpired(saved)) {
      setAuthToken(saved);
      setState(parseToken(saved));
    } else {
      localStorage.removeItem(KEY);
      setAuthToken(null);
      setState({ token: null, username: null, userId: null, role: null });
    }
  }, []);

  // Interceptor 401
  useEffect(() => {
    const id = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err?.response?.status === 401) {
          localStorage.removeItem(KEY);
          setAuthToken(null);
          setState({ token: null, username: null, userId: null, role: null });
        }
        return Promise.reject(err);
      },
    );
    return () => api.interceptors.response.eject(id);
  }, []);

  const login = async (username: string, password: string) => {
    const { data } = await api.post<{ access_token: string }>('/auth/login', {
      username,
      password,
    });

    // ✅ guardar SIEMPRE con la misma key
    localStorage.setItem(KEY, data.access_token);
    setAuthToken(data.access_token);
    setState(parseToken(data.access_token));
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    setAuthToken(null);
    setState({ token: null, username: null, userId: null, role: null, bodegaId: null });
  };

  const value = useMemo<AuthContextValue>(() => ({ ...state, login, logout }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
