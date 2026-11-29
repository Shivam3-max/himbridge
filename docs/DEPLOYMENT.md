# Going live

The portal is a standard Node.js (Next.js) app with a MySQL / MariaDB database, so it runs on ordinary web hosting
with Node.js support as well as on a VPS. Three common routes:

| Route                                              | Good for                          | You manage              |
| -------------------------------------------------- | --------------------------------- | ----------------------- |
| **H. Hostinger Node.js hosting** (current live)    | Uses your existing hosting plan   | Almost nothing          |
| **A. One VPS with Docker**                         | Full control, lowest monthly cost | Server updates, backups |
| **B. Managed platform** (Render, Railway, Fly.io…) | Least server work                 | Almost nothing          |

Whichever you pick, you need: the domain, a MySQL database, an SMTP email account, and (recommended) an S3-compatible
bucket for uploads.

---

## H. Hostinger (Business / Cloud web hosting)

1. **Database:** hPanel → Databases → MySQL Databases → create a database and user (names get a `u123456789_` prefix).
2. **Website:** hPanel → Websites → add the domain as a **Node.js app**. Deploy from GitHub (branch of this repo) with
   Node.js **22**, framework **Next.js**, build command `npm run build`. Every push to that branch redeploys.
3. **Environment variables** (Node.js app → Environment variables). No connection string or secret key to paste:

   | Variable | Value |
   | --- | --- |
   | `DB_HOST` | `localhost` |
   | `DB_PORT` | `3306` |
   | `DB_NAME` / `DB_USER` | from step 1 |
   | `DB_PASSWORD` | the database password (special characters are fine) |
   | `PUBLIC_URL` | `https://yourdomain.com` |
   | `HIMBRIDGE_DATA_DIR` | a folder **outside** the site, e.g. `/home/u123456789/himbridge-data` |
   | `HIMBRIDGE_ADMIN_EMAIL` / `HIMBRIDGE_ADMIN_PASSWORD` | first admin login (remove the password after signing in) |
   | `SMTP_URL`, `MAIL_FROM` | optional — without them emails only appear in Admin → Email outbox |

   On start-up the app builds `DATABASE_URL` from the `DB_*` values, applies migrations, creates the admin, stores uploads
   in `HIMBRIDGE_DATA_DIR/uploads` and generates its session secret once in `HIMBRIDGE_DATA_DIR/auth-secret`.
4. **Check:** `https://yourdomain.com/api/health` → `{"status":"ok"}`. Startup messages (`[startup] …`) are in the
   Node.js app's runtime logs.
5. **Backups:** hPanel backs up the database; also download the `HIMBRIDGE_DATA_DIR` folder regularly (keep
   `auth-secret` — replacing it signs everyone out, nothing more).

---

## A. VPS with Docker (DigitalOcean, Hetzner, AWS Lightsail, Hostinger VPS…)

Minimum: 2 vCPU, 2–4 GB RAM, 40 GB disk, Ubuntu 24.04.

1. **Point the domain at the server.** In your DNS, create an `A` record for `@` and for `www` → the server's IP.
2. **Install Docker** on the server: `curl -fsSL https://get.docker.com | sh`
3. **Get the code:** `git clone https://github.com/Shivam3-max/himbridge.git && cd himbridge`
4. **Configure:** `cp .env.production.example .env.production` and fill in every value:
   - `DOMAIN` / `APP_URL` — your domain
   - `DB_PASSWORD` — `openssl rand -base64 24` (password of the bundled MySQL)
   - `BETTER_AUTH_SECRET` — `openssl rand -base64 32`
   - `SMTP_URL`, `MAIL_FROM` — from your email provider (verification and reset emails depend on it)
5. **Start everything:**
   ```bash
   docker compose --env-file .env.production up -d --build
   ```
   This starts MySQL, applies migrations, starts the app and Caddy. Caddy fetches the HTTPS certificate on first
   request (ports 80 and 443 must be open).
6. **Create the first admin:** add `HIMBRIDGE_ADMIN_EMAIL` and `HIMBRIDGE_ADMIN_PASSWORD` to `.env.production` and
   restart the app (`docker compose --env-file .env.production up -d`); remove the password afterwards.
7. **Check:** `https://your-domain/api/health` should return `{"status":"ok"}`.

**Updating to a new version:** `git pull && docker compose --env-file .env.production up -d --build` (migrations run
automatically).

**Backups (do this on day one):**

- Database: schedule `docker compose exec -T db sh -c 'mysqldump -u himbridge -p"$MYSQL_PASSWORD" himbridge' | gzip > backup-$(date +%F).sql.gz` daily
  (cron) and copy it off the server.
- Uploads: back up the `uploads` Docker volume, or switch to `STORAGE_DRIVER=s3` so files live in a bucket.

---

## B. Managed platform

1. Create a **managed MySQL** (PlanetScale, Aiven, DigitalOcean, AWS RDS…) and copy its connection string (`mysql://…`).
2. Create a web service from this repository using the **Dockerfile** (target `runner`), or with
   build `npm ci && npm run build`, start `npm start`.
3. Set environment variables: `DATABASE_URL`, `APP_URL`, `BETTER_AUTH_SECRET`, `SMTP_URL`, `MAIL_FROM`, and
   `STORAGE_DRIVER=s3` + `S3_*` (managed platforms usually have no persistent disk).
4. Add a release/pre-deploy command: `npm run db:migrate`.
5. Attach your domain in the platform's dashboard and follow its DNS instructions (HTTPS is automatic).
6. Set `HIMBRIDGE_ADMIN_EMAIL` + `HIMBRIDGE_ADMIN_PASSWORD` for the first admin (see step A6).

> Serverless hosts (e.g. Vercel) also work with a managed MySQL and S3 storage, since nothing in the app needs a
> local disk once `STORAGE_DRIVER=s3`.

---

## Before launch checklist

- [ ] `APP_URL` is the final `https://` domain (email links use it)
- [ ] Real `BETTER_AUTH_SECRET`, never the example value
- [ ] SMTP works: register a test account and receive the verification email (Admin → Email outbox shows status)
- [ ] **No demo data** — do not run `npm run db:seed` in production (it refuses unless `ALLOW_DEMO_SEED=true`)
- [ ] Daily database backup is running and a restore has been tested
- [ ] Uploads are backed up or on S3
- [ ] Terms of Use, Privacy Policy and refund/dispute policy published (About → Terms & privacy is a placeholder)
- [ ] Bank / LC details process agreed with the accounts desk (payments are confirmed manually by admins)
