#!/bin/bash
# Creates (idempotently) the DNS-only internet egress network for Session 4's
# recon lab attacker containers, and locks it down to port 53 only via a
# fixed-name bridge + DOCKER-USER iptables rules.
#
# Why this exists: the recon-sandbox attacker container is normally fully
# isolated (server/src/reconSandbox/manager.ts's `cyberlabs-recon-net` has no
# internet route at all) so it can only touch the lab's own internal target.
# Real-world OSINT (section 3's DNS reconnaissance against a live, legal
# practice domain like zonetransfer.me) needs actual internet access - but
# granting full internet access would also let nmap/curl/anything else reach
# real, unauthorized third-party infrastructure, which is exactly the risk
# the isolated design exists to avoid. This network threads that needle:
# real DNS queries only, nothing else gets out.
#
# The bridge gets a FIXED name (not Docker's default random br-<hash>) so
# these iptables rules keep working even if the network is ever deleted and
# recreated - a random name would silently orphan the rules and leave the
# new network with no restriction at all (full internet access again).
#
# Safe to re-run - every step checks for existence first.
set -euo pipefail

NETWORK_NAME="cyberlabs-recon-egress"
BRIDGE_NAME="recon-egress0"

if ! docker network inspect "$NETWORK_NAME" >/dev/null 2>&1; then
  echo "[recon-egress] creating network $NETWORK_NAME (bridge: $BRIDGE_NAME)"
  docker network create --driver bridge -o com.docker.network.bridge.name="$BRIDGE_NAME" "$NETWORK_NAME"
else
  echo "[recon-egress] network $NETWORK_NAME already exists"
fi

add_rule_if_missing() {
  if ! iptables -C DOCKER-USER "$@" 2>/dev/null; then
    echo "[recon-egress] adding iptables rule: $*"
    iptables -A DOCKER-USER "$@"
  fi
}

# Order matters: both ACCEPTs must be added before the catch-all DROP.
add_rule_if_missing -i "$BRIDGE_NAME" ! -o "$BRIDGE_NAME" -p udp --dport 53 -j ACCEPT
add_rule_if_missing -i "$BRIDGE_NAME" ! -o "$BRIDGE_NAME" -p tcp --dport 53 -j ACCEPT
add_rule_if_missing -i "$BRIDGE_NAME" ! -o "$BRIDGE_NAME" -j DROP

echo "[recon-egress] done"
