# Sistema de Gestión de Carpetas Fiscales

Sistema de gestión documental para el control de carpetas fiscales, préstamos, auditoría y reportes.
Construido con **Express.js** (Backend API), **React + Vite + TailwindCSS** (Frontend) y **SQLite** (Base de datos).

---

## Requisitos Previos

- **Node.js** v18 o superior
- **npm** v9 o superior

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone <repo-url>
cd Fiscalia

# 2. Instalar dependencias (backend + frontend en un solo comando)
npm install

# 3. Inicializar la base de datos (opcional, ya incluida)
#    Para regenerar desde cero:
sqlite3 db/fiscal_db.sqlite ".read db/schema.sql" ".read db/seed.sql"
```

## Configuración

Editar el archivo `.env` en la raíz del proyecto:

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PORT` | Puerto del servidor backend | `3000` |
| `DB_PATH` | Ruta absoluta a la base de datos SQLite | `D:/proyectos/Fiscalia/db/fiscal_db.sqlite` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | `fiscal_sistema_jwt_secret_2026` |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token | `8h` |
| `FRONTEND_URL` | Origen permitido para CORS | `http://localhost:5173` |

> También existe `backend/.env` con la misma configuración para ejecución directa del backend.

## Despliegue Local

### Iniciar backend y frontend simultáneamente

```bash
npm run dev
```

### O por separado

```bash
# Terminal 1 - Backend (http://localhost:3000)
npm run server

# Terminal 2 - Frontend (http://localhost:5173)
cd frontend && npm run dev
```

### Acceder al sistema

Abrir el navegador en: **http://localhost:5173**

### Credenciales de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin2026!` | Administrador |
| `fiscal1` | `Demo2026!` | Fiscal |
| `archivo1` | `Demo2026!` | Archivista |
| `consultor` | `Demo2026!` | Consultor |

---

## Estructura del Proyecto

```
Fiscalia/
├── backend/
│   ├── index.js              # Punto de entrada del servidor
│   ├── src/
│   │   ├── controllers/      # Lógica de negocio
│   │   ├── routes/           # Definición de rutas REST
│   │   ├── models/           # Acceso a base de datos
│   │   ├── middlewares/      # Autenticación JWT
│   │   ├── services/         # Email, utilerías
│   │   └── db.js             # Conexión a SQLite
│   └── .env                  # Variables de entorno del backend
├── frontend/                 # React + Vite + TailwindCSS (Puerto 5173)
│   └── vite.config.js        # Proxy /api → backend
├── db/
│   ├── schema.sql            # Esquema de la base de datos
│   ├── seed.sql              # Datos de demostración
│   └── fiscal_db.sqlite      # Base de datos SQLite
├── .env                      # Variables de entorno (raíz)
└── package.json              # Scripts del monorepo
```

---

## Scripts Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia backend y frontend en paralelo (concurrently) |
| `npm run server` | Inicia solo el backend con `--watch` (hot reload) |
| `npm start` | Inicia solo el backend en producción |
| `npm run build --prefix frontend` | Compila el frontend para producción |

---

## Endpoints de la API (Puerto 3000)

| Método | Ruta                             | Descripción                     | Auth |
|--------|----------------------------------|---------------------------------|------|
| POST   | `/api/auth/login`                | Iniciar sesión (retorna JWT)    | ❌   |
| POST   | `/api/auth/registrar`            | Registrar nuevo usuario         | ❌   |
| GET    | `/api/usuarios`                  | Listar usuarios                 | ✅   |
| GET    | `/api/carpetas`                  | Listar carpetas (paginado)      | ✅   |
| POST   | `/api/carpetas`                  | Crear carpeta                   | ✅   |
| PATCH  | `/api/carpetas/:id/estado`       | Cambiar estado carpeta          | ✅   |
| GET    | `/api/fiscalias`                 | Listar fiscalías                | ✅   |
| GET    | `/api/despachos?fiscalia_id=X`   | Listar despachos por fiscalía   | ✅   |
| GET    | `/api/prestamos`                 | Listar préstamos                | ✅   |
| POST   | `/api/prestamos`                 | Registrar préstamo              | ✅   |
| PATCH  | `/api/prestamos/:id/devolver`    | Registrar devolución            | ✅   |
| GET    | `/api/historial`                 | Consultar auditoría             | ✅   |
| GET    | `/api/notificaciones`            | Ver notificaciones del usuario  | ✅   |
| GET    | `/api/reportes/carpetas/pdf`     | Descargar reporte PDF           | ✅   |
| GET    | `/api/reportes/carpetas/excel`   | Descargar reporte Excel         | ✅   |

---

## ✅ Requerimientos No Funcionales Implementados

| Código | Requerimiento         | Implementación |
|--------|-----------------------|----------------|
| RNF01  | Arquitectura MVC      | Express: Router→Controller→Model / React: Pages→Hooks→Services |
| RNF02  | API REST              | JSON sobre HTTP en todos los endpoints |
| RNF03  | Base de datos relacional | SQLite con claves foráneas estrictas |
| RNF04  | Seguridad JWT         | Middleware `verificarToken` en rutas protegidas |
| RNF05  | Control de auditoría  | Tabla `auditoria` - registro en cada operación |
| RNF06  | Respuesta < 3s        | `node-sqlite3-wasm` síncrono, paginación |
| RNF07  | Responsive            | TailwindCSS Mobile-First en todo el frontend |
| RNF08  | Exportación PDF/Excel | `pdfkit` y `exceljs` en el backend |
| RNF09  | Logs de errores       | `morgan` en consola + errores capturados en middleware global |
