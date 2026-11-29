# Deploying Himbridge on Hostinger (Node.js + MySQL)

Himbridge is a **Node.js app** (it is not PHP, so plain shared hosting cannot run it). On Hostinger you need a plan that
includes **Node.js Web Apps**: Business Web Hosting, any Cloud plan, or a VPS. Single and Premium shared plans cannot
run it.

The app needs:
- Node.js **20.12 or newer** (choose 22.x or 24.x in hPanel)
- One MySQL database (Hostinger's MySQL/MariaDB works)
- One npm package, `mysql2`. Hostinger runs `npm install` for you.

---

## 1. Create the MySQL database

hPanel → **Databases → MySQL Databases** → create a database and a user (example: `u123456789_himbridge`).
Write down the **database name, username, password**. The host is usually `localhost`.

There's no need to import anything. On first start the app creates all tables itself from `server/schema.sql`. To
create them yourself first, import `server/schema.sql` in **phpMyAdmin** (running it twice is safe).

## 2. Create the Node.js app

hPanel → **Websites → Add website → Node.js Apps** (or on an existing site: **Advanced → Node.js**).

Deploy the code one of two ways:
- **GitHub (recommended):** connect the repository and branch `main`. Each push can redeploy.
- **Upload a ZIP:** build the ZIP on your PC *without* `node_modules`, `data` and `.env`:

  ```powershell
  git archive --format=zip -o himbridge.zip HEAD
  ```

Build settings:

| Setting | Value |
|---|---|
| Framework / preset | Other (Express / custom) |
| Node version | 22.x (or newer) |
| Install command | `npm install` |
| Build command | `npm run build` (does nothing; there is no build step) |
| Entry file / start | `server/start.js` (or `npm start`) |

## 3. Environment variables

Enter these in the app's **Environment variables** section (see `.env.example`):

| Variable | Example | Notes |
|---|---|---|
| `DB_HOST` | `localhost` | from hPanel → MySQL Databases |
| `DB_PORT` | `3306` | |
| `DB_NAME` | `u123456789_himbridge` | |
| `DB_USER` | `u123456789_himbridge` | |
| `DB_PASSWORD` | your DB password | |
| `PUBLIC_URL` | `https://yourdomain.com` | **required**: used in email links and marks the login cookie Secure |
| `HIMBRIDGE_ADMIN_EMAIL` | `admin@yourdomain.com` | first admin, created once |
| `HIMBRIDGE_ADMIN_PASSWORD` | 8+ characters | delete it after the first successful start |
| `HIMBRIDGE_DATA_DIR` | `/home/u123456789/himbridge-data` | uploaded files; **keep outside the app folder** |

Hostinger sets `PORT` itself, so don't add it.

**Alternative for secrets:** instead of entering `DB_PASSWORD` / `HIMBRIDGE_ADMIN_*` in hPanel, create a file named
`.env` inside the `HIMBRIDGE_DATA_DIR` folder (File Manager), one `NAME=value` per line. The app reads it on start. It
sits outside the deployed code, so redeploys keep it, and it is not reachable from the web. Values set in hPanel win
over the file.

> **Why `HIMBRIDGE_DATA_DIR` matters:** accounts, products and orders are in MySQL and survive redeploys. Uploaded
> files (KYC documents, product photos, QC and shipping documents) are saved on disk. If they sit inside the app
> folder, a redeploy can delete them. Use a folder in your home directory. Find the path in hPanel → File Manager,
> or with `pwd` over SSH.

## 4. Deploy and check

1. Click **Deploy**, then open the app's **Logs**. A good start looks like:
   ```
   {"level":"INFO","message":"Starting Himbridge on Node v22..., database u123..._himbridge @ localhost ..."}
   Created admin account admin@yourdomain.com
   {"level":"INFO","message":"Himbridge server loaded"}
   ```
2. If the site only says *"Himbridge is starting up"*, the logs contain `Startup failed: ...`. This is almost always
   a wrong DB name, user or password (`ER_ACCESS_DENIED_ERROR`) or a missing variable.
3. Log in at `https://yourdomain.com/login` with the admin email and password.
4. Remove `HIMBRIDGE_ADMIN_PASSWORD` from the environment variables and redeploy or restart. The admin account stays.
5. Turn on **SSL** for the domain (hPanel → Security → SSL), and make sure `PUBLIC_URL` starts with `https://`.

## 5. After launch

- **Backups:** hPanel backs up databases. Also back up the `HIMBRIDGE_DATA_DIR` folder (File Manager → compress → download).
- **Email:** emails (verification, password reset) are not sent yet. They are stored and shown in **Admin → Email
  Outbox**. To send real mail, implement `sendMail()` in `server/server.js`, for example with Hostinger SMTP
  (`smtp.hostinger.com`, port 465) using the `nodemailer` package.
- **Connection limit:** shared plans limit MySQL connections per user. The app uses a pool of 5 (`DB_POOL_SIZE`).
  Lower it if the logs show `ER_TOO_MANY_USER_CONNECTIONS`.
- **Upload size:** files are capped at 5 MB each by the app, which is within Hostinger's limits.

## Local development

1. Create a local MySQL database (Laragon, XAMPP or MySQL Server).
2. Copy `.env.example` to `.env` and fill it in. `.env` is git-ignored and loaded automatically.
3. Run:
   ```powershell
   npm install
   ```
   ```powershell
   npm run dev
   ```
   The app runs at http://localhost:3870. To start over, drop and recreate the database.
