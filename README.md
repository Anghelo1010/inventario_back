# Inventory Management API - Documentación del Backend

Bienvenido a la API de Gestión de Inventario.  
Este documento ofrece una guía completa para entender, ejecutar y extender el servicio backend.



## Tabla de Contenidos

1.  [Descripción General](#descripción-general)
2.  [Tecnologías Principales](#tecnologías-principales)
3.  [Estructura del Proyecto](#estructura-del-proyecto)
4.  [Conceptos Clave](#conceptos-clave)
      - [Flujo de Autenticación](#flujo-de-autenticación)
      - [Autorización (Permisos)](#autorización-permisos)
5.  [Configuración para Desarrollo Local](#configuración-para-desarrollo-local)
6.  [Cómo Agregar un Nuevo Departamento](#cómo-agregar-un-nuevo-departamento)
7.  [Recomendaciones de Mejora](#recomendaciones-de-mejora)

## Descripción General

Este es un backend basado en Node.js y Express para una aplicación de gestión de inventario.  
Proporciona una API RESTful para manejar usuarios, inventario de hardware, departamentos y roles de usuario (scopes).  
Utiliza una base de datos PostgreSQL y cuenta con un sistema robusto de control de acceso basado en roles (RBAC) jerárquico.

El sistema está diseñado para ser multi-tenant por departamento, donde el acceso a recursos está restringido tanto por el rol como por el departamento asignado al usuario.

## Tecnologías Principales

  * **Runtime**: Node.js
  * **Framework**: Express.js
  * **Base de datos**: PostgreSQL (usando la librería `pg`)
  * **Autenticación**: Basada en sesiones (usando `express-session`)
  * **Variables de entorno**: `dotenv`
  * **Logging de API**: `morgan`


## Estructura del Proyecto

El proyecto sigue una arquitectura inspirada en Modelo-Vista-Controlador (MVC) para separar responsabilidades.

```

/
├── config/             # Credenciales de base de datos y definiciones de scopes.
├── controllers/        # Lógica de petición/respuesta.
├── middleware/         # Funciones que corren antes de los controladores (ej. validaciones de auth).
├── models/             # Lógica de datos; interacción directa con la base de datos.
├── routes/             # Endpoints de la API y conexión con controladores.
├── services/           # Lógica de negocio (ej. gestión de jerarquía de scopes).
├── .env                # Variables de entorno (!!! NO SUBIR A GIT !!!).
├── app.js              # Punto de entrada principal de la aplicación.
├── db.js               # Inicializa el pool de conexión a la base de datos.
└── package.json        # Dependencias y scripts del proyecto.

````

## Conceptos Clave

### Flujo de Autenticación

La autenticación se maneja mediante sesiones de usuario.

1.  El usuario envía un `POST` con `username` y `password` a `/api/auth/login`.
2.  El `authController` valida las credenciales contra la base de datos usando `User.findByUsername` y `User.verifyPassword`.
3.  Si es exitoso, se crea una sesión en el servidor y se envía una cookie segura `httpOnly` (`connect.sid`) al cliente.
4.  En las siguientes peticiones a rutas protegidas, el middleware `isAuthenticated` en `middleware/authMiddleware.js` valida que exista `req.session.user`. Si no existe, responde con `401 Unauthorized`.

### Autorización (Permisos)

La autorización se gestiona con dos sistemas complementarios: **Scopes** y **Departamentos**.

#### 1. Permisos Basados en Scopes (Roles)

El sistema usa una jerarquía de roles definida en `services/scopeService.js`.

  * **Cómo funciona**: Al iniciar la app (`initializeScopes`), se consulta la tabla `scopes` y se construye un mapa en memoria con las relaciones padre-hijo (ej. `Manager` hereda de `Employee`, `Owner` de `Manager`).
  * **Validación**: La función `hasSufficientScope(userScope, requiredScope)` valida si un rol es suficiente. Sube en la jerarquía y concede acceso si encuentra el scope requerido.
  * **Caso especial**: El scope `Owner` siempre tiene acceso.
  * **Implementación**: La lógica está en los controladores, especialmente en `controllers/usersController.js`.

#### 2. Permisos Basados en Departamentos

Este sistema restringe el acceso a funcionalidades completas según el departamento del usuario.

  * **Cómo funciona**: El archivo `middleware/departmentAuthMiddleware.js` define la función `permitDepartment(requiredDepartment)`.
  * **Implementación**: Se aplica a nivel de router.  
    Ejemplo: en `routes/hardware.js`, la línea `router.use(permitDepartment('Hardware'));` asegura que solo los usuarios del departamento **Hardware** (o con scope `Owner`) puedan acceder.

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
````

### 3. Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido (ajusta los valores según tu entorno):

```.env
NODE_ENV=local
# NODE_ENV=production
DATABASE_URL=supabase_urñ
# --- Base de Datos Local ---
DB_USER_LOCAL=root
DB_PASSWORD_LOCAL=the_one_on_env
DB_NAME_LOCAL=Inventario
DB_HOST_LOCAL=localhost
DB_PORT_LOCAL=5432

# --- Base de Datos Online (Supabase) ---
COOKIE_SECURE=false
DB_USER_ONLINE=
DB_PASSWORD_ONLINE=

# --- Sesión de Express ---
SESSION_SECRET=tu-clave-larga-y-segura
```

### 4. Configuración de Base de Datos

Tienes dos opciones para configurar PostgreSQL.

#### Opción A: Usando Docker (Recomendada) 🐳

1. Asegúrate de que Docker Desktop esté en ejecución.

2. Ejecuta en la terminal (cambia `the_one_on_env` por tu contraseña definida en `.env`):

   ```bash
   docker run -d --name Inventario -e POSTGRES_USER=root -e POSTGRES_PASSWORD=the_one_on_env -e POSTGRES_DB=Inventario -p 5432:5432 postgres:14
   ```

3. La base de datos estará lista.
   Aún necesitas crear las tablas (`users`, `scopes`, etc.) y datos iniciales.

#### Opción B: Instalación Local de PostgreSQL

1. Instala PostgreSQL (`versión 14`).
2. Crea un usuario y base de datos con credenciales que coincidan con tu `.env`.
3. Crea las tablas necesarias (`users`, `scopes`, `department`, `equipo`, etc.) y agrega datos iniciales.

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

## Cómo Agregar un Nuevo Departamento

Ejemplo: agregar un departamento **"Software"**.

**Paso 1: Insertar en la base de datos**

```sql
INSERT INTO department (name, description) VALUES ('Software', 'Gestión de licencias y activos de software.');
```

**Paso 2: Crear Modelo y Controlador**

* `models/Software.js`
* `controllers/softwareController.js`

**Paso 3: Crear el Archivo de Rutas**

```javascript
// routes/software.js
const router = require('express').Router();
const softwareController = require('../controllers/softwareController');
const isAuthenticated = require('../middleware/authMiddleware');
const permitDepartment = require('../middleware/departmentAuthMiddleware');

router.use(isAuthenticated);
router.use(permitDepartment('Software'));

router.get('/', softwareController.getAll);
router.post('/', softwareController.create);
router.put('/:id', softwareController.update);
router.delete('/:id', softwareController.delete);

module.exports = router;
```

**Paso 4: Registrar la Ruta en `app.js`**

```javascript
// app.js
const softwareRoutes = require('./routes/software');

app.use('/api/hardware', hardwareRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/scopes', scopeRoutes);
app.use('/api/software', softwareRoutes);
```

¡Listo! El nuevo módulo de departamento queda integrado y seguro.