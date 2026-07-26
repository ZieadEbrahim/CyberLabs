#!/bin/bash
# Daily encrypted database backup, pushed to a dedicated private GitHub repo.
# Run via cron (see deploy/backup/cyberlabs-backup.cron) - not part of the
# app itself, this is host-side ops tooling.
#
# Pipeline: mysqldump -> gzip -> age (public-key encryption) -> git commit/push.
# Nothing unencrypted ever touches disk - the dump is piped straight through
# gzip and age in memory before the encrypted result is written to the
# backups repo's working tree.
#
# Only the PUBLIC age key lives here (safe - it can only encrypt, not
# decrypt). The private key was generated once, shown to the account owner,
# and deleted from this host - losing it means the backups below become
# permanently unreadable, so it must be stored safely off this server.
set -euo pipefail

AGE_PUBLIC_KEY="age1aqfvnky3ru37rj60pehhte3pjmc6j5zw2qugdczxkkpsetvu2yws5y75l9"
BACKUP_REPO_DIR="/home/0xnull/cyberlabs-backups"
RETENTION_DAYS=14
ENV_FILE="/home/0xnull/cyberlabs-react/server/.env"
MYSQL_CONTAINER="cyberlabs-mysql"

if [ ! -d "$BACKUP_REPO_DIR/.git" ]; then
  echo "[backup] $BACKUP_REPO_DIR is not a git repo - run the one-time setup first (see deploy/backup/README.md)" >&2
  exit 1
fi

set -a
source "$ENV_FILE"
set +a

DATE="$(date +%Y-%m-%d)"
mkdir -p "$BACKUP_REPO_DIR/backups"
DUMP_FILE="$BACKUP_REPO_DIR/backups/cyberlabs-$DATE.sql.gz.age"

echo "[backup] dumping $MYSQL_DATABASE -> $DUMP_FILE"
docker exec "$MYSQL_CONTAINER" mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" \
    --single-transaction --routines --triggers "$MYSQL_DATABASE" \
  | gzip \
  | age -r "$AGE_PUBLIC_KEY" -o "$DUMP_FILE"

echo "[backup] pruning backups older than $RETENTION_DAYS days"
find "$BACKUP_REPO_DIR/backups" -name 'cyberlabs-*.sql.gz.age' -mtime "+$RETENTION_DAYS" -print -delete

cd "$BACKUP_REPO_DIR"
git add backups/
if git diff --cached --quiet; then
  echo "[backup] nothing changed, skipping commit"
else
  git commit -m "Backup $DATE" --quiet
  git push origin main --quiet
  echo "[backup] pushed backup for $DATE"
fi
