# CyberLabs

Hands-on cybersecurity training platform — a Vite/React SPA backed by a Node/Express API and MySQL.

## Architecture

- `src/` — Vite + React 19 + TypeScript SPA. Talks to the API at the same-origin `/api` path (no client-side DB credentials).
- `server/` — Express API: JWT + bcrypt auth, mysql2 for data access, Nodemailer for verify-email/password-reset mail.
- MySQL runs in Docker (`docker-compose.yml`); schema lives in `server/db/schema.sql`.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `server/.env.example` to `server/.env` and fill in real values — at minimum a `JWT_SECRET` and the MySQL passwords (generate randoms with `openssl rand -hex 32`).
3. Start MySQL:
   ```
   docker compose up -d
   ```
4. Apply the schema (first run only, safe to re-run):
   ```
   set -a; source server/.env; set +a
   docker exec -i cyberlabs-mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" < server/db/schema.sql
   ```
5. Run the frontend and API together:
   ```
   npm run dev:full
   ```
   Frontend: http://localhost:5173 (Vite proxies `/api` to the Express server on :4000). Or run `npm run dev` / `npm run server` separately.

### Promoting the first admin

There's no UI for this — after an account has signed up and verified its email, run:
```sql
UPDATE users SET role = 'admin' WHERE email = 'someone@example.com';
```

### Practice sandbox images

The hands-on lab terminals (Session 2, Session 4) run inside real Docker containers, built from images that are **not** built automatically by anything in this repo — build them once on the host after cloning, and again any time their Dockerfile changes:
```
docker build -t cyberlabs-sandbox:latest sandbox/
docker build -t cyberlabs-recon-attacker:latest recon-sandbox/attacker/
docker build -t cyberlabs-recon-target:latest recon-sandbox/target/
```
Session 4's recon lab additionally needs a Docker network and a single shared "target" container — both are created automatically by the API on startup (`ensureReconInfra()` in `server/src/reconSandbox/manager.ts`) as long as `cyberlabs-recon-target:latest` has already been built; nothing manual is needed beyond the `docker build` above. Session 3's Windows lab is a scripted CMD interpreter (`server/src/winSandbox`), not a container, so it needs no image at all.

### Email

Signup and password-reset links are sent via Nodemailer over SMTP, configured by the `SMTP_*` vars in `server/.env`. Until a relay is configured, links are only logged to the server console (`npm run server` output) — enough to test locally before wiring up a real provider (e.g. Resend, Brevo, Mailgun).

---

## Frontend tooling notes

Vite + `@vitejs/plugin-react` (Oxc-based) with the React Compiler not enabled (see [this documentation](https://react.dev/learn/react-compiler/installation) to add it). Linting is via [Oxlint](https://oxc.rs); to enable type-aware rules, install `oxlint-tsgolint` and add `"options": { "typeAware": true }` to `.oxlintrc.json` — see the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules).
