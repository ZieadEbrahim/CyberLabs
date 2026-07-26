# CyberLabs database backups

This is a dedicated orphan branch of the main CyberLabs repo, kept separate
from `main` on purpose - `main` has the app's source code, this branch has
nothing but daily encrypted database dumps under `backups/`. Cloning `main`
never pulls this branch's binary history along with it.

See `deploy/backup/README.md` on the `main` branch for what's in these
files, how they're encrypted, and how to restore one.
