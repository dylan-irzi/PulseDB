# PulseDB

PulseDB is a lightweight, modern, and highly modular **No-Code Database UI & Automation Engine** built with Next.js, React, and SQLite (via `better-sqlite3`). It empowers teams to manage databases, create real-time BI dashboards, and automate processes with custom scripts without writing complex server infrastructure.

---

## 🚀 Key Features

### 1. No-Code Table Builder & CRUD
* **Dynamic Table Management:** Create, rename, or delete tables in real time.
* **Flexible Schemas:** Add, delete, and modify columns dynamically (Types: Text, Number, Select, Boolean, Date).
* **Required Fields Validation:** Mark fields as required or optional in edit mode to validate data entry when adding new records.
* **Multi-language Support:** Easily toggle UI between English and Spanish, driven by an external translations dictionary.

### 2. Business Intelligence (BI) Dashboard
* **Multiple Dashboards:** Create and organize multiple dashboards to isolate metrics.
* **Inline Renaming:** Double-click on dashboard tabs to change their names instantly.
* **Custom Widgets:** Create 4 types of metrics cards:
  * **KPI Cards:** Displays aggregated database metrics.
  * **Objective (Compliance) Visualizer:** Track target achievements using clean horizontal progress bars.
  * **Bar Charts:** Show horizontal comparative metrics with full name labels (supporting direct mappings without mathematical operations).
  * **Line Charts:** Trace trend metrics over time.
* **Responsive Layout Grid:** Customize widget sizes dynamically:
  * **Width:** 1 Column, 2 Columns, or Full Width.
  * **Height:** Small (160px), Medium (260px), Large (400px).

### 3. Superpower Automation Engine
* **Sandbox JS Scripts:** Execute JavaScript code within a secure VM sandbox environment.
* **Exposed APIs:** Scripts have built-in access to:
  * DB Operations via `db.getRecords()`, `db.insertRecord()`, `db.updateRecord()`, `db.deleteRecord()`.
  * External network requests using standard `fetch()`.
  * `console.log()` outputs.
* **Flexible Triggers:**
  * **Manual:** Run live code with a single click.
  * **On Insert (`ON_INSERT`):** Trigger script execution instantly when a new record is added to a specific table.
  * **Scheduled (CRON):** Run background tasks at specified intervals (from 15 minutes to 1 month).
* **Execution Logs:** Monitor real-time execution outputs and review execution history logs.

---

## 🛠️ Project Structure

The project follows a modular Next.js App Router structure for easy maintainability:

```text
├── app/                      # Next.js Pages and API Routes
│   ├── api/                  # API endpoints (Projects, Tables, Scripts, Dashboards)
│   ├── assets/               # Brand SVGs and identity files
│   ├── project/[name]/       # Main workspace dashboard
│   ├── globals.css           # Global theme variables (sleek dark mode)
│   └── page.js               # Landing & Welcome workspace selector
├── components/               # Reusable React UI Components
│   ├── Sidebar.jsx           # Main sidebar navigation (Workspace, Tables, Dashboards)
│   ├── TopBar.jsx            # Table actions toolbar (Filters, Sort, Fields)
│   ├── DataGrid.jsx          # Editable relational grid sheet
│   ├── DashboardView.jsx     # BI Dashboard grid builder & widget editor
│   ├── SuperpowerView.jsx    # Automation engine editor & history logs panel
│   ├── RecordFormModal.jsx   # Data entry form (validates required columns)
│   └── ColumnFormModal.jsx   # Add/edit table fields modal
├── lib/                      # Business & Data logic helpers
│   ├── db.js                 # SQLite database query compiler (metadata & schemas)
│   └── scriptRunner.js       # Secured Node VM script execution sandbox
├── manager/                  # Created database files directory (automatically generated)
└── public/                   # Public assets (icons, SVGs, favicon)
```

---

## ⚡ Getting Started

### Prerequisites
* **Node.js** (v18.x or higher recommended)
* **npm** or **yarn**

### Installation
1. Install project dependencies:
   ```bash
   npm install
   ```

2. Start the local development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your web browser to explore PulseDB.

---

## 📦 Deployment & Production Build

To build the production bundle:
```bash
npm run build
npm start
```
*Note: User databases are stored in the local `manager/` directory. Be sure to back up or persist this folder if deploying to containerized environments.*
