# ApexBuild Infrastructure — Construction Company Website & Admin CMS

Full-stack corporate construction company web platform built with **React + Vite + Tailwind CSS** (frontend) and **Node.js + Express + Mongoose/MongoDB** (backend, with automatic local persistent JSON fallback when MongoDB is not configured or unavailable).

In production, the Express server serves the compiled frontend (`client/dist`), all REST API endpoints (`/api/*`), and uploaded media/documents (`/uploads/*`) from a single Node.js Web Service.

---

## Architecture Overview

```text
construction-company-website/
├── package.json                 # Root scripts (dev, build, build:render, start, backup)
├── render.yaml                  # Render Web Service Blueprint configuration
├── .gitignore                   # Excludes .env files, node_modules, dist, runtime data/uploads/backups
├── README.md
├── client/                      # React 18 + Vite + Tailwind CSS SPA
│   ├── public/images/           # Optimized WebP architectural & site photography
│   ├── src/
│   │   ├── components/          # Navbar, Footer, Layout, ProjectCard, BeforeAfterSlider, SpamGuardField, etc.
│   │   ├── context/SiteContext.jsx
│   │   ├── pages/               # Home, About, Services, Projects, ProjectDetail, Calculator, Careers, Vendors, Contact
│   │   ├── pages/admin/         # AdminLoginPage, AdminDashboardPage, CMS & Leads panels
│   │   └── services/api.js      # Relative /api/* REST client (same-origin in production, Vite proxy in dev)
│   ├── tailwind.config.js
│   └── vite.config.js           # Dev proxy for /api and /uploads -> http://localhost:5000
└── server/                      # Express.js REST API, static SPA host & database layer
    ├── scripts/backup.js        # Daily / on-demand JSON database backup snapshot utility
    ├── src/
    │   ├── middleware/          # JWT auth, Multer + Sharp WebP uploads, HMAC anti-spam guard
    │   ├── models/schemas.js    # Mongoose schemas (AdminUser, Project, Service, Inquiry, CalculatorLead, etc.)
    │   ├── repositories/        # Unified DB repository (MongoDB via Mongoose or local JSON store)
    │   ├── routes/              # publicRoutes.js (/api/public/*) & adminRoutes.js (/api/admin/*)
    │   ├── utils/               # Nodemailer notifications & PDF brochure generator
    │   ├── seed.js              # Initial sample data & admin user seeder
    │   └── index.js             # Express entry point (API + /uploads + client/dist SPA fallback)
    ├── .env.example             # Environment variable template (safe to commit)
    └── .env                     # Local-only secrets (gitignored — NEVER commit)
```

---

## MongoDB: Required or Optional?

- **Locally / Development:** **Optional.** If `MONGO_URI` is omitted or unreachable, `server/src/repositories/dataStore.js` automatically falls back to `local-json` mode (`server/data/db.json`).
- **Public Production (Render):** **Technically optional, but strongly recommended.**
  - On Render Web Services without a paid Persistent Disk, the container filesystem is **ephemeral**: any redeploy, restart, or free-tier sleep/wake resets `server/data/db.json`, `server/uploads/`, and `server/backups/`.
  - Connecting a free **MongoDB Atlas** cluster via `MONGO_URI` ensures all CMS edits, projects, services, inquiries, calculator leads, job applications, vendors, and settings persist across deployments.
  - Note: Uploaded files (`server/uploads/images`, `server/uploads/docs`) are stored on local disk. To persist uploaded resumes, vendor documents, and newly uploaded CMS images across redeploys on Render, attach a **Render Persistent Disk** and set `UPLOAD_DIR` (and optionally `DATA_DIR`, `BACKUP_DIR`) to paths on that mounted disk.

---

## Environment Variables

Configure these in `server/.env` locally (copy from `server/.env.example`) or in Render's **Environment** tab for production:

| Variable | Required in Production | Default / Example | Purpose |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | **Yes** | `production` | Enables production security checks, logging, and CSP HTTPS upgrades |
| `PORT` | Injected by Render | `5000` | Port Express listens on (`0.0.0.0:$PORT`) |
| `JWT_SECRET` | **Yes** | Random 32+ char string | Signs Admin JWTs & anti-spam HMAC tokens (server refuses dev fallback in production) |
| `JWT_EXPIRES_IN` | No | `1d` | JWT token expiration lifetime |
| `ADMIN_EMAIL` | **Yes** (first seed) | `admin@yourdomain.com` | Initial superadmin login email created on first boot |
| `ADMIN_PASSWORD` | **Yes** (first seed) | Strong password | Initial superadmin password (server refuses default `Admin@12345` in production) |
| `MONGO_URI` | Recommended | `mongodb+srv://...` | MongoDB Atlas connection string (falls back to `local-json` if omitted) |
| `CLIENT_URL` | No (same-origin) | `https://your-app.onrender.com` | Comma-separated allowed CORS origins (optional when Express serves `client/dist`) |
| `SPAM_SECRET` | No | Falls back to `JWT_SECRET` | Optional separate HMAC secret for form anti-spam checks |
| `DATA_DIR` | No | `server/data` | Override directory for `db.json` (useful with a Render Persistent Disk) |
| `UPLOAD_DIR` | No | `server/uploads` | Override directory for uploaded images & documents |
| `BACKUP_DIR` | No | `server/backups` | Override directory for JSON backup snapshots |
| `SMTP_HOST` | No | `smtp.gmail.com` / etc. | SMTP host for lead email alerts (logged to console if omitted) |
| `SMTP_PORT` | No | `587` | SMTP port (`465` for SSL, `587` for STARTTLS) |
| `SMTP_USER` | No | — | SMTP username |
| `SMTP_PASS` | No | — | SMTP password / app password |
| `NOTIFY_EMAIL` | No | — | Recipient email address for new lead & application notifications |

---

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. **Configure local environment**:
   Copy `server/.env.example` to `server/.env` and set your local values.

3. **Start development servers** (Vite frontend on `:5173` proxying `/api` and `/uploads` to Express on `:5000`):
   ```bash
   npm run dev
   ```

4. **Test production build & single-server mode locally**:
   ```bash
   npm run build
   npm start
   ```
   Then open `http://localhost:5000` (Express serves both the React production bundle and `/api/*`).

---

## Deploying to Render (Web Service)

> **Security check before pushing to GitHub:** Ensure `.gitignore` is in place and verify `git status` does **not** include `server/.env`, `server/data/`, `server/backups/`, or `server/uploads/`.

### Option A: Blueprint Deploy (`render.yaml`)
1. Push your repository to GitHub or GitLab.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New +** -> **Blueprint**.
3. Connect your repository; Render reads `render.yaml` automatically.
4. Enter the prompted secret environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGO_URI`, and optional SMTP settings). `JWT_SECRET` is auto-generated by Render.
5. Click **Apply** to build and launch.

### Option B: Manual Render Web Service Setup
1. Push your repository to GitHub or GitLab.
2. In Render, click **New +** -> **Web Service** and connect your repository.
3. Configure the service settings:
   - **Runtime:** `Node`
   - **Root Directory:** *(leave blank / repository root)*
   - **Build Command:**
     ```bash
     npm run build:render
     ```
     *(Installs `client` devDependencies including Vite/Tailwind even when `NODE_ENV=production`, builds `client/dist`, and installs `server` production dependencies.)*
   - **Start Command:**
     ```bash
     npm start
     ```
   - **Health Check Path:** `/api/health`
4. Add Environment Variables under **Environment**:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = *(generate a strong random 32+ character string)*
   - `JWT_EXPIRES_IN` = `1d`
   - `ADMIN_EMAIL` = *(your admin login email)*
   - `ADMIN_PASSWORD` = *(your strong admin password)*
   - `MONGO_URI` = *(your MongoDB Atlas connection string — ensure Atlas Network Access allows Render IPs or `0.0.0.0/0`)*
   - *(Optional)* `CLIENT_URL` = `https://your-service-name.onrender.com`
   - *(Optional)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL`
5. *(Optional for uploaded file persistence)* Under **Disks**, mount a Persistent Disk (e.g. `/var/data`) and set:
   - `UPLOAD_DIR=/var/data/uploads`
   - `BACKUP_DIR=/var/data/backups`
   - `DATA_DIR=/var/data/data` *(only needed if not using MongoDB)*
6. Deploy the service and verify `https://your-service-name.onrender.com/api/health` returns `{"ok":true,"dbMode":"mongodb",...}`.

---

## Database Backups
- Automatic daily snapshots run every 24 hours via `runBackup()`.
- Manual backup via CLI: `npm run backup`
- On-demand backup from the Admin Dashboard Overview tab.
