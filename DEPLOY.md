# Deploying a change to production (0xnull.site)

There's no CI/CD here — this box is both the git working tree and the live
server (nginx serves straight from `dist/`, `cyberlabs-api.service` runs
`server/src/*` directly via `tsx`). After pulling/merging a change, figure out
which of these apply and do **all** of them — a partial deploy is how "old
code still running" bugs happen.

## 1. Frontend-only change (`src/**`)

```
npm run build
```
That's it — `dist/` is served directly, no restart needed. `index.html` is
served with `Cache-Control: no-cache`, so there's no stale-edge-cache step
either (confirm with `curl -sI https://0xnull.site/ | grep cache-control`
if in doubt).

## 2. Backend change (`server/src/**`)

```
sudo systemctl restart cyberlabs-api
sleep 2 && curl -s https://0xnull.site/api/health   # expect {"ok":true}
journalctl -u cyberlabs-api --no-pager -n 20         # check for startup errors
```
`tsx` runs straight from source — no separate server build step. **This is
the one that's easy to forget**, since nothing fails loudly if you skip it;
the old process just keeps answering requests with old route logic (this bit
us during Session 4's build — a JSON-parsing error on the frontend that was
actually the API returning its default HTML 404 page for a route that didn't
exist in the still-running old process).

## 3. Database schema change (`server/db/schema.sql`)

```
set -a; source server/.env; set +a
docker exec -i cyberlabs-mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" < server/db/schema.sql
```
Safe to re-run any time — every statement is idempotent.

## 4. New/changed practice sandbox image (`sandbox/`, `recon-sandbox/*/`)

```
docker build -t cyberlabs-sandbox:latest sandbox/
docker build -t cyberlabs-recon-attacker:latest recon-sandbox/attacker/
docker build -t cyberlabs-recon-target:latest recon-sandbox/target/
```
Existing running containers aren't affected until they're next recreated
(idle timeout or a student clicking "Start Machine" again) — the recon lab's
shared target container specifically needs a manual replace to pick up a new
image, since `ensureReconInfra()` only builds it once if missing:
```
docker rm -f cyberlabs-recon-target
sudo systemctl restart cyberlabs-api   # recreates it from the new image on boot
```

## 5. nginx config change (`/etc/nginx/sites-available/0xnull.site`)

```
sudo nginx -t                    # validate syntax first, always
sudo systemctl reload nginx      # reload, not restart - doesn't drop connections
```
The file itself isn't tracked in this repo (it lives only in
`/etc/nginx/sites-available/`) — if you edit it, keep a copy of what changed
somewhere reviewable, since there's no git history for it.

## Quick sanity check after any deploy

```
curl -s https://0xnull.site/api/health                     # {"ok":true}
curl -s -o /dev/null -w "%{http_code}\n" https://0xnull.site/  # 200
docker ps --format "{{.Names}}: {{.Status}}"                # sandbox/recon containers healthy
```
