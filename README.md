# COMPUTEC Frontend (React TSX + Bootstrap 5)

Frontend del **sistema de control de inventario y logística** que consume una **API REST en NestJS**.

Incluye:
- Sección pública (Home, Contacto)
- Autenticación con JWT contra la API (`/auth/login`)
- Rutas protegidas (`/admin`)
- Control de acceso por **roles** (ADMIN, BODEGA, LOGISTICA)
- CRUD (mínimo 2 módulos): **Categorías**, **Productos**, + extra: **Transportes**
- Modo **claro/oscuro** (Bootstrap 5.3 `data-bs-theme`)

## Requisitos
- Node.js 18+ (recomendado 20+)
- API NestJS ejecutándose (por defecto `http://localhost:3000`)

## Instalación
```bash
npm install
```

## Variables de entorno
Crea un archivo `.env` basado en `.env.example`:
```env
VITE_API_URL=http://localhost:3000
```

## Ejecutar en desarrollo
```bash
npm run dev
```
Abrir: `http://localhost:5173`

## Credenciales de prueba (seed del backend)
- Usuario: `admin`
- Clave: `admin123`

> En el backend se crean los roles: `ADMIN`, `BODEGA`, `LOGISTICA`.

## Estructura
- `src/lib`: axios + utilidades (jwt, api)
- `src/context`: AuthContext (sesión + token)
- `src/layouts`: layouts público/privado
- `src/routes`: protección de rutas y gates por rol
- `src/pages`: pantallas (home/login/admin)

## Reglas por rol (frontend)
> Nota: en tu backend actual, los endpoints están protegidos por JWT, pero no hay decorators `@Roles()` por endpoint.
> **La restricción por rol se aplica en la UI** (menú y botones). Si necesitas que sea 100% “real”, agrega `@Roles()` en NestJS.

- ADMIN: todo (incluye eliminar).
- BODEGA: crear/editar categorías y productos (no elimina).
- LOGISTICA: crear/editar transportes (no elimina).

## Endpoints usados
- Login: `POST /auth/login`
- Categorías: `GET/POST/PUT/DELETE /categoria`
- Productos: `GET/POST/PUT/DELETE /producto`
  - Create/Update usa `multipart/form-data` (campo file `imagen`, opcional)
- Transportes: `GET/POST/PUT/DELETE /transporte`

## Evidencia sugerida (capturas obligatorias)
1. Home (público)
2. Login
3. Dashboard / menú privado
4. Listado consumiendo API (ej. Productos)
5. Formulario creando o editando (respuesta exitosa)
6. Restricción por rol (ej. botón **Eliminar** oculto para BODEGA/LOGISTICA)

## Video (3–6 min)
Mostrar:
- Parte pública
- Login
- Entrada a `/admin`
- Rol activo
- CRUD real consumiendo API
- Restricción por rol

