# Daily encrypted database backups

`backup-db.sh` dumps the MySQL database, compresses it, encrypts it, and
pushes it to the **`backups` branch of this same repo** - a separate orphan
branch (no shared history with `main`), so daily binary dump commits never
show up when someone clones/pulls the app's actual source code on `main`.
Runs daily via cron.

## Why encrypted

The dump contains real student PII (emails, bcrypt password hashes, names)
and instructor data. Encrypting with `age` before it ever leaves this host
means even if the backups repo (or a GitHub credential, or this whole VPS)
is ever compromised, the backups themselves are useless without the private
key - which was generated once, shown to the account owner, and deleted from
this server. It is **not** stored anywhere in this repo, this server, or
recoverable if lost - back it up somewhere durable and separate (a password
manager, printed and stored physically, etc.).

## One-time setup (already done on this host - kept here for RECOVERY.md)

1. Generate the keypair: `age-keygen -o key.txt` - gives a public key
   (`age1...`, safe to hardcode into `backup-db.sh`) and a private key
   (`AGE-SECRET-KEY-1...`, shown once to the account owner, then deleted).
2. Clone this same repo a second time into its own directory, checked out
   on a fresh orphan branch so it starts with zero shared history with
   `main` - reuses the same deploy key already granted write access to this
   repo for `main` (no second GitHub repo, no second deploy key needed):
   ```
   git clone git@github.com:<owner>/CyberLabs.git /home/0xnull/cyberlabs-backups
   cd /home/0xnull/cyberlabs-backups
   git config core.sshCommand "ssh -i ~/.ssh/cyberlabs_github_deploy -o IdentitiesOnly=yes"
   git config user.name "<your name>"
   git config user.email "<your email>"
   git checkout --orphan backups
   git rm -rf .
   mkdir -p backups
   git commit -m "Start backups branch" --allow-empty
   git push -u origin backups
   ```
3. Install the cron job: `crontab -l | { cat; cat deploy/backup/cyberlabs-backup.cron; } | crontab -`

## Restoring from a backup

```
age -d -i <path-to-your-saved-private-key> cyberlabs-2026-07-27.sql.gz.age | gunzip > restore.sql
set -a; source server/.env; set +a
docker exec -i cyberlabs-mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" < restore.sql
```
This is the step referenced in the main repo's `RECOVERY.md` for restoring
real data onto a freshly rebuilt VPS, rather than starting from an empty
schema.

## Known limitation: repo growth

Because the dumps are encrypted, git's delta compression can't meaningfully
compress one day's backup against the previous day's (encrypted output looks
essentially random even when the underlying data barely changed) - so this
repo's shared `.git` object store grows by roughly one full backup's size
every day, even though old *files* are pruned from the `backups` branch's
working tree after 14 days. This growth lives in the same object store as
`main` (branches in one repo share it), though `main`'s own history and
clone size are unaffected unless someone fetches all branches. For a small
app's database this is a non-issue for a long time; if it ever becomes one,
periodically re-initializing the `backups` branch from scratch (fresh
orphan branch, force-pushed over the old one) is the simple fix - nothing
here treats old backup history as precious on its own.
