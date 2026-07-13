# PulseDB

PulseDB es un motor de automatización e interfaz visual no-code modular construido con Next.js, React y SQLite (a través de `better-sqlite3`). Permite a equipos gestionar bases de datos relacionales locales, construir tableros de BI interactivos en tiempo real y ejecutar scripts de automatización personalizados sin necesidad de configurar servidores adicionales.

---

## 🚀 Características Principales

### 1. Creador de Tablas No-Code y CRUD
* **Gestión de Tablas Dinámica:** Crea, renombra o elimina tablas en tiempo real directamente desde la UI.
* **Esquemas Flexibles:** Añade, edita o elimina columnas al instante (Tipos de datos soportados: Texto, Número, Selección, Booleano, Fecha).
* **Validación de Campos Obligatorios:** Configura en modo edición qué campos son obligatorios u opcionales para validar el ingreso de nuevos registros.
* **Soporte Multiidioma:** Cambia instantáneamente la interfaz entre inglés y español usando un archivo externo de traducciones.

### 2. Tablero de Business Intelligence (BI)
* **Múltiples Tableros:** Crea múltiples dashboards independientes para separar tus métricas e insights.
* **Renombrado Inline:** Haz doble clic sobre las pestañas de tableros activos para cambiar su nombre al instante.
* **Widgets Personalizables:** Añade 4 tipos de widgets con configuraciones flexibles:
  * **Tarjetas KPI:** Muestra datos métricos agregados.
  * **Visualizador de Objetivos:** Mide y monitorea metas con una barra de progreso horizontal moderna y minimalista.
  * **Gráficos de Barras:** Visualiza métricas de comparación en barras horizontales con nombres completos en las etiquetas (permite mapeos directos 1 a 1 sin forzar operaciones matemáticas).
  * **Gráficos de Líneas:** Evalúa la evolución e historial de tus datos en el tiempo.
* **Cuadrícula de Diseño Responsiva (Grid):** Ajusta las dimensiones de los widgets libremente:
  * **Ancho:** 1 columna, 2 columnas o ancho completo.
  * **Alto:** Pequeño (160px), Mediano (260px) o Grande (400px).

### 3. Motor de Automatización "Superpower"
* **Sandbox JS Scripts:** Ejecuta scripts de JavaScript directamente desde el servidor en un sandbox de VM seguro.
* **APIs Internas Expuestas:** Los scripts cuentan con acceso incorporado a:
  * Consultas a la base de datos local via `db.getRecords()`, `db.insertRecord()`, `db.updateRecord()` y `db.deleteRecord()`.
  * Peticiones a APIs externas a través de `fetch()`.
  * Impresión de logs de terminal mediante `console.log()`.
* **Triggers Flexibles:**
  * **Manual:** Ejecuta pruebas de scripts al instante haciendo clic en el botón "Ejecutar Script".
  * **Al Insertar (`ON_INSERT`):** Corre el código de forma automática cuando un registro es insertado en una tabla específica.
  * **Programados (CRON):** Programa scripts para que corran solos en intervalos definidos (desde 15 minutos hasta 1 mes).
* **Logs en Tiempo Real:** Visualiza las salidas de consola de tus scripts y consulta el historial completo de logs almacenados.

---

## 🛠️ Estructura del Proyecto

El proyecto se encuentra organizado de forma modular usando Next.js App Router:

```text
├── app/                      # Rutas de Páginas y endpoints de API (Next.js)
│   ├── api/                  # Controladores de backend (Proyectos, Tablas, Scripts, Dashboards)
│   ├── assets/               # Recursos de marca (Logo e Isologo SVG)
│   ├── project/[name]/       # Interfaz del espacio de trabajo
│   ├── globals.css           # Estilos globales y variables de tema (sleek dark mode)
│   └── page.js               # Landing page y selector de espacios de trabajo
├── components/               # Componentes React de UI reutilizables
│   ├── Sidebar.jsx           # Panel de navegación lateral (Tablas, Dashboards y workspace)
│   ├── TopBar.jsx            # Barra de acciones de tabla (Filtros, Ordenar, Modo Edición)
│   ├── DataGrid.jsx          # Hoja relacional interactiva y edición inline
│   ├── DashboardView.jsx     # Panel de BI con constructor de widgets responsivos
│   ├── SuperpowerView.jsx    # Terminal del motor de scripts, CRONs e histórico de logs
│   ├── RecordFormModal.jsx   # Formulario modal de inserción con validación de obligatoriedad
│   └── ColumnFormModal.jsx   # Creador y editor de columnas del esquema
├── lib/                      # Lógica de datos y utilidades auxiliares
│   ├── db.js                 # Manejador de consultas SQLite y metadatos de esquemas
│   └── scriptRunner.js       # Entorno seguro VM de Node para ejecución aislada de scripts
├── manager/                  # Carpeta de almacenamiento físico de bases de datos SQLite (autogenerada)
└── public/                   # Recursos estáticos servidos de forma pública (Logo, favicon)
```

---

## ⚡ Comenzar el Desarrollo

### Requisitos Previos
* **Node.js** (v18.x o superior recomendado)
* **npm** o **yarn**

### Instalación
1. Descarga e instala las dependencias del proyecto:
   ```bash
   npm install
   ```

2. Arranca el servidor de desarrollo local:
   ```bash
   npm run dev
   ```

3. Abre tu navegador en [http://localhost:3000](http://localhost:3000) para acceder a PulseDB.

---

## 📦 Despliegue en Producción

Para construir y levantar el bundle optimizado de producción:
```bash
npm run build
npm start
```
*Nota: Las bases de datos de usuario se guardan físicamente en el directorio `manager/`. Asegúrate de persistir esta carpeta si realizas despliegues en entornos basados en contenedores.*
