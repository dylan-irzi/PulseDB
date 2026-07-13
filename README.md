<div align="center">

<picture>
  <img src="public/assets/logo-pulsedb.svg" alt="PulseDB Logo" width="300" />
</picture>

# PulseDB

**Modular No-Code Database UI & Automation Engine**  
**Interfaz No-Code Modular para Bases de Datos y Motor de Automatización**

[![Next.js](https://img.shields.io/badge/Next.js-16.x-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.x-61dafb?logo=react)](https://react.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003b57?logo=sqlite)](https://github.com/WiseLibs/better-sqlite3)

</div>

---

> 🇺🇸 [English](#-english) · 🇪🇸 [Español](#-español)

---

## 🇺🇸 English

PulseDB is a lightweight, modern and modular **No-Code Database UI & Automation Engine** built with Next.js, React and SQLite (`better-sqlite3`). It lets teams manage local relational databases, build real-time BI dashboards, and automate workflows with custom scripts — all without writing complex server infrastructure.

### 🚀 Key Features

#### 1. No-Code Table Builder & CRUD
- **Dynamic Table Management:** Create, rename or delete tables in real time from the UI.
- **Flexible Schemas:** Add, edit or remove columns instantly (Types: Text, Number, Select, Boolean, Date).
- **Required Field Validation:** Mark columns as required or optional in edit mode to enforce data integrity.
- **Multi-language Support:** Toggle the UI between English and Spanish via an external translations file.

#### 2. Business Intelligence (BI) Dashboard
- **Multiple Dashboards:** Create independent dashboards to segment your metrics.
- **Inline Renaming:** Double-click any dashboard tab to rename it instantly.
- **4 Custom Widget Types:**
  - **KPI Cards** — Aggregate single metrics from your data.
  - **Objective (Compliance) Bar** — Track goal progress with clean horizontal progress bars.
  - **Bar Charts** — Compare values with full-label horizontal bars (supports direct 1:1 field mapping without requiring aggregation).
  - **Line Charts** — Trace trends over time.
- **Responsive Grid Layout:**
  - **Width:** 1 Column, 2 Columns, or Full Width.
  - **Height:** Small (160px), Medium (260px), or Large (400px).

#### 3. Superpower Automation Engine
- **Secure JS Sandbox:** Execute custom JavaScript in a hardened Node VM sandbox.
- **Built-in APIs exposed to scripts:**

```js
await db.getRecords('TableName')
await db.insertRecord('TableName', { field: value })
await db.updateRecord('TableName', id, { field: value })
await db.deleteRecord('TableName', id)
await fetch('https://external-api.com')
console.log('Result:', data)
```

- **Flexible Triggers:**
  - **Manual** — Run scripts instantly on demand.
  - **On Insert (`ON_INSERT`)** — Auto-trigger when a record is inserted into a specific table.
  - **Scheduled (`CRON`)** — Run background tasks at fixed intervals (15 min to 1 month).
- **Execution Logs** — View real-time console output and browse historical execution logs.

### 🗂️ Project Structure

```
app/                      # Next.js App Router (pages + API routes)
  api/                    # REST API endpoints (projects, tables, scripts, dashboards)
  assets/                 # Brand SVGs (logo & isologo)
  project/[name]/         # Main workspace page
  globals.css             # Global dark theme variables
  page.js                 # Landing page / workspace selector
components/               # Reusable React UI components
  Sidebar.jsx             # Navigation sidebar (tables, dashboards, views)
  TopBar.jsx              # Toolbar (filter, sort, edit mode, superpower)
  DataGrid.jsx            # Editable relational spreadsheet grid
  DashboardView.jsx       # BI Dashboard builder + widget editor modal
  SuperpowerView.jsx      # Script editor, CRON manager, execution log viewer
  RecordFormModal.jsx     # Insert/edit record modal (with required field validation)
  ColumnFormModal.jsx     # Add/edit column schema modal
lib/                      # Core logic helpers
  db.js                   # SQLite query manager + metadata schema handler
  scriptRunner.js         # Node VM secure sandbox for script execution
manager/                  # Auto-generated local SQLite database files
public/                   # Statically served files (logo SVG, favicon)
```

### ⚡ Getting Started

**Prerequisites:** Node.js v18+ and npm or yarn.

```bash
# 1. Clone the repository
git clone https://github.com/dylan-irzi/PulseDB.git
cd PulseDB

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser → http://localhost:3000
```

### 📦 Production Build

```bash
npm run build
npm start
```

> **Note:** User databases are stored in the `manager/` directory. Persist this folder when deploying to containerized environments.

---

## 🇪🇸 Español

PulseDB es un motor de automatización e interfaz visual no-code modular construido con Next.js, React y SQLite (`better-sqlite3`). Permite a equipos gestionar bases de datos relacionales locales, construir tableros de BI interactivos y ejecutar scripts de automatización personalizados, todo sin configurar infraestructura de servidor adicional.

### 🚀 Características Principales

#### 1. Constructor de Tablas No-Code y CRUD
- **Gestión Dinámica de Tablas:** Crea, renombra o elimina tablas en tiempo real directamente desde la interfaz.
- **Esquemas Flexibles:** Añade, edita o elimina columnas al instante (Tipos: Texto, Número, Selección, Booleano, Fecha).
- **Validación de Campos Obligatorios:** Configura en modo edición qué campos son requeridos u opcionales para garantizar la integridad de datos.
- **Soporte Multiidioma:** Cambia la UI entre inglés y español usando un archivo externo de traducciones.

#### 2. Tablero de Business Intelligence (BI)
- **Múltiples Tableros:** Crea dashboards independientes para separar tus métricas e insights.
- **Renombrado Inline:** Haz doble clic en la pestaña activa de un tablero para renombrarlo al instante.
- **4 Tipos de Widgets Configurables:**
  - **KPI Cards** — Métricas únicas con valores agregados desde tus datos.
  - **Objetivo (Progreso)** — Mide el avance hacia metas con barras de progreso horizontales.
  - **Gráficos de Barras** — Comparativas de valores con etiquetas completas en barras horizontales.
  - **Gráficos de Líneas** — Evalúa la evolución de métricas en el tiempo.
- **Cuadrícula de Diseño Responsiva:**
  - **Ancho:** 1 columna, 2 columnas o ancho completo.
  - **Alto:** Pequeño (160px), Mediano (260px) o Grande (400px).

#### 3. Motor de Automatización "Superpower"
- **Sandbox JS Seguro:** Ejecuta JavaScript personalizado en un entorno de VM Node.js aislado.
- **APIs internas disponibles para scripts:**

```js
await db.getRecords('NombreTabla')
await db.insertRecord('NombreTabla', { campo: valor })
await db.updateRecord('NombreTabla', id, { campo: valor })
await db.deleteRecord('NombreTabla', id)
await fetch('https://api-externa.com')
console.log('Resultado:', datos)
```

- **Triggers Flexibles:**
  - **Manual** — Ejecuta scripts al instante con un clic.
  - **Al Insertar (`ON_INSERT`)** — Disparado automáticamente cuando se inserta un registro en una tabla específica.
  - **Programado (`CRON`)** — Ejecuta tareas de fondo en intervalos definidos (desde 15 minutos hasta 1 mes).
- **Logs de Ejecución** — Visualiza la salida de consola en tiempo real y consulta el historial de ejecuciones guardadas.

### 🗂️ Estructura del Proyecto

```
app/                      # Next.js App Router (páginas y rutas API)
  api/                    # Endpoints REST (proyectos, tablas, scripts, dashboards)
  assets/                 # SVGs de marca (logo e isologo)
  project/[name]/         # Interfaz principal del espacio de trabajo
  globals.css             # Variables de tema oscuro globales
  page.js                 # Landing page y selector de proyectos
components/               # Componentes React reutilizables de UI
  Sidebar.jsx             # Sidebar de navegación (tablas, dashboards, vistas)
  TopBar.jsx              # Barra de herramientas (filtros, orden, modo edición)
  DataGrid.jsx            # Hoja de datos relacional editable inline
  DashboardView.jsx       # Constructor de dashboards BI + editor de widgets
  SuperpowerView.jsx      # Editor de scripts, gestor CRON y visor de logs
  RecordFormModal.jsx     # Modal de inserción/edición con validación de obligatoriedad
  ColumnFormModal.jsx     # Modal para añadir/editar columnas del esquema
lib/                      # Lógica de datos y utilidades core
  db.js                   # Manejador de consultas SQLite + metadatos de esquemas
  scriptRunner.js         # Sandbox seguro de Node VM para ejecución de scripts
manager/                  # Bases de datos SQLite locales (generadas automáticamente)
public/                   # Archivos estáticos públicos (logo, favicon)
```

### ⚡ Instalación y Desarrollo

**Requisitos Previos:** Node.js v18+ y npm o yarn.

```bash
# 1. Clonar el repositorio
git clone https://github.com/dylan-irzi/PulseDB.git
cd PulseDB

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev

# 4. Abrir en el navegador → http://localhost:3000
```

### 📦 Despliegue en Producción

```bash
npm run build
npm start
```

> **Nota:** Las bases de datos de usuario se almacenan en el directorio `manager/`. Persiste esta carpeta al desplegar en entornos basados en contenedores.

---

<div align="center">

**Built with ❤️ using Next.js · React · SQLite**

</div>
