# Documentación del Sistema de Inventario - Backend

## Tabla de Contenidos

- [Arquitectura General](#arquitectura-general)
- [Autenticación y Autorización](#autenticación-y-autorización)
- [Estructura de Archivos](#estructura-de-archivos)
- [Base de Datos](#base-de-datos)
- [Configuración para Desarrollo Local](#configuración-para-desarrollo-local)
- [Flujo de Peticiones](#flujo-de-peticiones)
- [Sistema de Permisos](#sistema-de-permisos)

## Arquitectura General

El backend está construido con Node.js y Express, utilizando PostgreSQL como base de datos. Sigue una arquitectura MVC (Modelo-Vista-Controlador) con separación clara de responsabilidades:

- **Models**: Gestionan el acceso a la base de datos
- **Controllers**: Manejan la lógica de negocio y las respuestas HTTP
- **Routes**: Definen los endpoints de la API
- **Middleware**: Gestionan autenticación, autorización y validaciones
- **Services**: Contienen lógica reutilizable (permisos, scopes)

## Autenticación y Autorización

### Sistema de Sesiones
- Utiliza `express-session` para gestionar sesiones
- Las sesiones tienen una duración de 3 minutos con renovación automática
- Implementa un endpoint `/api/auth/ping` para mantener la sesión activa

### Jerarquía de Scopes
El sistema implementa una jerarquía de permisos con tres niveles principales:

1. **Employee** (Nivel 1): Puede leer el inventario y editar su propio perfil
2. **Manager** (Nivel 2): Puede crear, leer y actualizar hardware; gestionar usuarios de su departamento
3. **Owner** (Nivel 3): Acceso completo a todos los recursos del sistema

### Control de Acceso por Departamento
- Los usuarios solo pueden acceder a recursos de su propio departamento
- Los Owners pueden acceder a todos los departamentos
- Middleware especializado (`permitDepartment`) valida el acceso por departamento

## Estructura de Archivos

```
backend/
├── config/
│   ├── database.js    # Configuración de conexión a BD
│   └── scopes.js      # Definición de scopes y validaciones
├── controllers/       # Lógica de controladores
├── middleware/        # Middlewares de autenticación y autorización
├── models/           # Modelos de base de datos
├── routes/           # Definición de rutas
├── services/         # Servicios de lógica de negocio
├── app.js           # Aplicación principal
└── db.js            # Pool de conexiones a PostgreSQL
```

## Base de Datos

### Configuración Dual
El sistema soporta dos configuraciones de base de datos:
- **Local**: Para desarrollo con PostgreSQL local
- **Online**: Para producción con Supabase

### Tablas Principales
- `users`: Usuarios del sistema con sus scopes y departamentos
- `equipo`: Inventario de hardware
- `tipo_equipo`: Tipos de equipos disponibles
- `scopes`: Definición de roles y permisos
- `department`: Departamentos de la organización

## Configuración para Desarrollo Local

Sigue estos pasos para ejecutar la API en tu máquina local.

### 1. Prerrequisitos

* **Node.js** (`v22.19.0` o superior recomendado)
* **NPM** o Yarn
* **Docker** y Docker Compose (recomendado para la base de datos)

### 2. Instalación

Clona el repositorio e instala dependencias:

```bash
git clone <repositorio>
npm install
```

### 3. Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido (ajusta los valores según tu entorno):

```.env
# --- LOCAL, DB LOCAL
Node Environment
NODE_ENV=development

# Local Database Credentials
DB_HOST_LOCAL=<DB_URL>
DB_PORT_LOCAL=<DB_PORT>
DB_USER_LOCAL=<DB_USER>
DB_PASSWORD_LOCAL=<DB_PASS>
DB_NAME_LOCAL=<DB_NAME>

Session Configuration
SESSION_SECRET=a_secure_local_secret_string
COOKIE_SECURE=false

# CORS Configuration for Local Frontend
FRONTEND_URL_DEV=<DEV_URL>

# --- LOCAL, SUPABASE
# Must be 'production' to force the use of DATABASE_URL in your database.js
# NODE_ENV=production

# Supabase Database URL
# DATABASE_URL=<SUPA_URL>

# Session Configuration
# SESSION_SECRET=a_very_strong_and_long_random_string_here

# Force the cookie to be insecure for your local HTTP server
# COOKIE_SECURE=false

# CORS to allow your local frontend
# FRONTEND_URL_DEV=<DEV_URL>


# --- PROD, SUPABASE
# Node Environment
# NODE_ENV=production

# Supabase Database URL
# DATABASE_URL=<SUPA_URL>

# Session Configuration
# SESSION_SECRET=a_very_strong_and_long_random_string_here
# COOKIE_SECURE=true

# CORS Configuration for Deployed Frontend
# FRONTEND_URL_PROD=<PROD_URL>
```

### 4. Configuración de Base de Datos

Tienes dos opciones para configurar PostgreSQL.

#### Opción A: Usando Docker (Recomendada) 🐳

1. Asegúrate de que Docker Desktop esté en ejecución.

2. Ejecuta en la terminal (cambia por los datos definidos en `.env`):

   ```bash
   docker run -d --name Inventario -e POSTGRES_USER=<DB_USER> -e POSTGRES_PASSWORD=<DB_PASS> -e POSTGRES_DB=<DB_NAME> -p 5432:5432 postgres:14
   ```

3. La base de datos estará lista.
   Aún necesitas crear las tablas y datos iniciales.

#### Opción B: Instalación Local de PostgreSQL

1. Instala PostgreSQL (`versión 14` recomendada).
2. Crea un usuario y base de datos con credenciales que coincidan con tu `.env`.
3. Crea las tablas necesarias y agrega datos iniciales.

### 5. Ejecutar el Servidor

Ejecuta en modo desarrollo con reinicios automáticos:

```bash
node --watch app.js
```

Si todo está correcto verás algo como:

```
Database connection mode: Local
Initializing scope hierarchy from database...
Scope hierarchy initialized successfully.
Server is listening on port 3000 ✅
```

API disponible en: `http://localhost:3000`

---

## Flujo de Peticiones

1. **Autenticación**: El usuario inicia sesión y se crea una sesión
2. **Validación de Permisos**: Middleware verifica scopes y departamento
3. **Procesamiento**: Controladores ejecutan la lógica de negocio
4. **Acceso a Datos**: Models interactúan con la base de datos
5. **Respuesta**: Se devuelve la respuesta con datos y permisos de UI

## Sistema de Permisos

### Permisos de Frontend
El servicio `permissionService.js` genera un objeto de permisos que se envía al frontend para controlar qué elementos de UI se muestran:

```javascript
{
  hardware: {
    canAccessModule: true,
    canCreate: true,
    canUpdate: true,
    canDelete: false
  },
  software: {
    canAccessModule: false,
    canCreate: false,
    canUpdate: false,
    canDelete: false
  },
  users: {
    canViewPage: true,
    canCreate: false
  }
}
```

### Validación en Backend
Todas las operaciones sensibles están protegidas por múltiples capas de validación:
- Autenticación con sesiones
- Validación de scopes jerárquicos
- Validación de departamento
- Validación de propiedad (para operaciones sobre uno mismo)

Este diseño asegura que incluso si el frontend muestra opciones inapropiadamente, el backend rechazará las operaciones no autorizadas.