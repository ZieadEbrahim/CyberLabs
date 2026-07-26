# Session 4 recon lab - the student's attacker box. Unlike Session 2's
# sandbox (sandbox/Dockerfile, --network none), this container is deliberately
# network-capable: it's attached to the isolated `cyberlabs-recon-net` bridge
# (server/src/reconSandbox/manager.ts), which has no route to the internet or
# the host - only to the shared target container next to it.
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      bash coreutils grep sed gawk findutils less nano \
      nmap curl netcat-openbsd dnsutils whois iputils-ping smbclient \
    && rm -rf /var/lib/apt/lists/*

# A real, unprivileged user - nmap's TCP connect scan (-sT) and service/
# version detection (-sV) need no elevated capabilities at all, so unlike
# Session 2's box there's no sudo/su story here to preserve.
RUN useradd -m -s /bin/bash student

USER student
WORKDIR /home/student
CMD ["/bin/bash"]
