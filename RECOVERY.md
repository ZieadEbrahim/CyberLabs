# Disaster recovery: rebuilding on a brand new VPS

This repo is the code+config backup for 0xnull.site. If the current VPS is
lost, here's how to stand the whole thing back up on a fresh one.

**Read this warning first: this repo does NOT back up the database.**
Everything in MySQL — every student account, every quiz/lab result, every
group/instructor setup — lives only on the current VPS's Docker volume
unless something else is backing it up. If there's no separate `mysqldump`
backup somewhere, losing this VPS means losing all of that, no matter how
current this repo is. Set up a real backup (a nightly cron `mysqldump` to
S3/Backblaze/another host, or your hosting provider's snapshot feature) if
that data actually matters to keep — this repo alone is not enough.

## 1. Base packages on the new host

```
# Node.js (whatever LTS matches package.json's engines, currently Node 20+), Docker, nginx, certbot
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs docker.io docker-compose-plugin nginx certbot python3-certbot-nginx
```

## 2. Clone and configure

```
git clone <this-repo-url> cyberlabs-react
cd cyberlabs-react
npm install
cp server/.env.example server/.env
# fill in server/.env for real: JWT_SECRET (openssl rand -hex 32), MySQL
# passwords, SMTP creds, Turnstile secret - none of these survive from the
# old box, they all have to be generated/entered fresh
```

## 3. Database

```
docker compose up -d
set -a; source server/.env; set +a
docker exec -i cyberlabs-mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" < server/db/schema.sql
# restore your separate mysqldump backup here, if you have one - see the
# warning above if you don't
npm run create-admin -- <email> <password> <username> super_admin
```

## 4. Build the practice sandbox images

```
docker build -t cyberlabs-sandbox:latest sandbox/
docker build -t cyberlabs-recon-attacker:latest recon-sandbox/attacker/
docker build -t cyberlabs-recon-target:latest recon-sandbox/target/
```

## 5. Frontend build + systemd service

```
npm run build
sudo cp deploy/systemd/cyberlabs-api.service /etc/systemd/system/cyberlabs-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now cyberlabs-api
```

## 6. nginx + TLS

```
sudo cp deploy/nginx/0xnull.site.conf /etc/nginx/sites-available/0xnull.site
sudo ln -s /etc/nginx/sites-available/0xnull.site /etc/nginx/sites-enabled/
sudo certbot --nginx -d 0xnull.site -d www.0xnull.site   # replaces the cert paths certbot manages in that file
sudo nginx -t && sudo systemctl reload nginx
```

## 7. DNS

Point 0xnull.site's A/AAAA records at the new host's IP (this repo obviously
can't do that part for you).

## 8. Verify

```
curl -s https://0xnull.site/api/health   # {"ok":true}
docker ps                                 # mysql, and the recon target container once the API's booted once
```
See `DEPLOY.md` for the ongoing (non-disaster) deploy checklist once this is running.
