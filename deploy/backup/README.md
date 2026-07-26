# Daily encrypted database backups

`backup-db.sh` dumps the MySQL database, compresses it, encrypts it, and
pushes it to a **separate** private GitHub repo dedicated to backups (kept
separate from the app's own source repo so binary backup blobs don't pollute
that repo's history). Runs daily via cron.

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
2. Create a new **private** GitHub repo dedicated to backups (e.g.
   `CyberLabs-Backups`), empty, no auto-init.
3. Generate a dedicated SSH deploy key for that repo (`ssh-keygen -t ed25519
   -f ~/.ssh/cyberlabs_backups_deploy`), add its public half as a deploy key
   on that repo with write access.
4. Clone it locally and point its git config at that key:
   ```
   git clone git@github.com:<owner>/CyberLabs-Backups.git /home/0xnull/cyberlabs-backups
   cd /home/0xnull/cyberlabs-backups
   git config core.sshCommand "ssh -i ~/.ssh/cyberlabs_backups_deploy -o IdentitiesOnly=yes"
   mkdir -p backups
   git add -A && git commit -m "Initial commit" --allow-empty && git push -u origin main
   ```
5. Install the cron job: `crontab -l | { cat; cat deploy/backup/cyberlabs-backup.cron; } | crontab -`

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
repo's `.git` history grows by roughly one full backup's size every day,
even though old *files* are pruned from the working tree after 14 days. For
a small app's database this is a non-issue for a long time; if it ever
becomes one, periodically re-initializing this backup repo from scratch
(fresh `git init`, push over the old history) is the simple fix - nothing
here treats old backup history as precious on its own.
