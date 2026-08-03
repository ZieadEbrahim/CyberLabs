# Recon lab DNS-only egress

`setup-recon-egress.sh` (run via `cyberlabs-recon-egress.service`, once at
boot, before `cyberlabs-api`) creates a Docker network for Session 4's recon
attacker containers that can reach the real internet - but only on port 53
(DNS). Everything else is dropped by a host-level `DOCKER-USER` iptables
rule.

## Why this exists

The recon lab's attacker container is normally fully isolated
(`server/src/reconSandbox/manager.ts`'s `cyberlabs-recon-net` has no route
out at all) so students can only ever touch the lab's own internal target -
no real-world exposure, no way to point `nmap`/`curl`/anything at a real,
unauthorized host. That's still true for everything except DNS.

Session 4's "Live Internet OSINT" tasks ask students to run real `dig`
queries against zonetransfer.me - a genuine, live, public domain a security
researcher (DigiNinja) deliberately keeps configured for exactly this kind
of legal, hands-on practice. Doing that for real needs actual internet
access. Granting *full* internet access to get there would also let every
other tool in the box (`nmap`, `curl`, the works) reach real, unauthorized
infrastructure - exactly the risk the isolated design exists to prevent. A
second network, egress-restricted to port 53 only, gets the real DNS access
without reopening that risk.

## Why a fixed bridge name

Docker normally names a bridge `br-<random hash>` tied to the network's ID.
If this network were ever deleted and recreated, a random name would leave
the iptables rules below pointing at a bridge that no longer exists - the
*new* network would have zero restriction (full internet access) until
someone noticed. Creating it with `-o com.docker.network.bridge.name=recon-egress0`
means the same iptables rules stay correct across any number of
delete/recreate cycles, since they target that name, not an ID-derived one.

## Verifying it's actually working

```
sudo iptables -L DOCKER-USER -n -v --line-numbers
```
Expect exactly 3 rules on the `recon-egress0` bridge: 2 `ACCEPT` (udp/tcp,
dport 53), then 1 `DROP` for everything else. If this list is empty, the
network has full unrestricted internet access - re-run
`sudo ./setup-recon-egress.sh` (safe, idempotent) or check that
`cyberlabs-recon-egress.service` is enabled and ran successfully
(`systemctl status cyberlabs-recon-egress`).
