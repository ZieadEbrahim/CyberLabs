# Disaster recovery: rebuilding on a brand new VPS

This repo is the code+config backup for 0xnull.site. If the current VPS is
lost, here's how to stand the whole thing back up on a fresh one.

**This repo does NOT back up the database - a separate daily job does.**
Everything in MySQL — every student account, every quiz/lab result, every
group/instructor setup — is dumped, encrypted, and pushed daily to a
separate orphan `backups` branch of this same repo by `deploy/backup/backup-db.sh`
(see `deploy/backup/README.md` for the full setup and the restore command).
That backup is only decryptable with the `age` private key shown once at
setup time and deliberately never stored on this server or in any repo — if
that key was lost, the encrypted backups are permanently unreadable no
matter how current this repo is.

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
# Restore real data from the encrypted daily backup (see
# deploy/backup/README.md's "Restoring from a backup" section for the full
# decrypt + restore commands) - needs the age private key saved outside
# this server. Skip this if you're fine starting with an empty database.
npm run create-admin -- <email> <password> <username> super_admin
```

## 4. Build the practice sandbox images

```
docker build -t cyberlabs-sandbox:latest sandbox/
docker build -t cyberlabs-recon-attacker:latest recon-sandbox/attacker/
docker build -t cyberlabs-recon-target:latest recon-sandbox/target/
```

## 5. Recon lab's DNS-only egress firewall

Session 4's "live internet OSINT" tasks need real DNS access from the recon
attacker container - but only DNS, nothing else, so it can't be used to reach
any other real internet service. This has to be set up before `cyberlabs-api`
starts (it creates the network with a fixed bridge name; this step locks
that bridge down to port 53 with a host-level firewall rule the app itself
has no privilege to set up):

```
sudo cp deploy/systemd/cyberlabs-recon-egress.service /etc/systemd/system/cyberlabs-recon-egress.service
sudo systemctl daemon-reload
sudo systemctl enable --now cyberlabs-recon-egress
sudo iptables -L DOCKER-USER -n -v   # confirm 3 rules on the recon-egress0 bridge: 2x ACCEPT (udp/tcp :53), 1x DROP
```
See `deploy/network/setup-recon-egress.sh` for what this actually does and why.

## 6. Frontend build + systemd service

```
npm run build
sudo cp deploy/systemd/cyberlabs-api.service /etc/systemd/system/cyberlabs-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now cyberlabs-api
```

## 7. nginx + TLS

```
sudo cp deploy/nginx/0xnull.site.conf /etc/nginx/sites-available/0xnull.site
sudo ln -s /etc/nginx/sites-available/0xnull.site /etc/nginx/sites-enabled/
sudo certbot --nginx -d 0xnull.site -d www.0xnull.site   # replaces the cert paths certbot manages in that file
sudo nginx -t && sudo systemctl reload nginx
```

## 8. DNS

Point 0xnull.site's A/AAAA records at the new host's IP (this repo obviously
can't do that part for you).

## 9. Verify

```
curl -s https://0xnull.site/api/health   # {"ok":true}
docker ps                                 # mysql, and the recon target container once the API's booted once
```
See `DEPLOY.md` for the ongoing (non-disaster) deploy checklist once this is running.
