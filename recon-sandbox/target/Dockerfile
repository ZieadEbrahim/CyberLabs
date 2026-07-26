# Session 4 recon lab - the shared "target" box every student's attacker
# container scans. One instance for the whole app (not per-student, see
# server/src/reconSandbox/manager.ts), reachable only on the isolated
# `cyberlabs-recon-net` bridge network - no internet egress, no route back to
# the host or to Session 2/3's containers. Every service and "finding" below
# is fake/seeded on purpose; nothing here is a real production workload.
#
# Deliberately reproduces this session's own canonical nmap example
# (Session4.tsx, "Port Scanning Fundamentals with Nmap"): FTP/SSH/HTTP/SMB
# open, MySQL closed - so what students read about and what they scan for
# real are the same shape. Exact service *versions* are whatever Debian
# bookworm ships (real packages, not scripted output), which may differ from
# the session's illustrative 3.0.3/8.2p1/2.4.41 example - that's expected and
# worth calling out in the lab instructions, not a bug to fix.
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
      openssh-server vsftpd apache2 samba \
    && rm -rf /var/lib/apt/lists/*

# --- FTP (21) - anonymous login intentionally enabled -----------------------
# vsftpd refuses to serve an anonymous chroot if that root (or anything above
# it) is writable by the ftp user - a real hardening check, not a bug - so
# /srv/ftp itself stays root-owned/755 and only the content inside is
# world-readable.
RUN mkdir -p /srv/ftp/pub \
    && printf 'FLAG{anonymous_ftp_exposed}\n' > /srv/ftp/pub/backup-notes.txt \
    && chmod -R a+rX /srv/ftp \
    && { \
         echo 'listen=YES'; \
         echo 'anonymous_enable=YES'; \
         echo 'anon_root=/srv/ftp'; \
         echo 'no_anon_password=YES'; \
         echo 'write_enable=NO'; \
         echo 'dirmessage_enable=YES'; \
         echo 'ftpd_banner=(vsFTPd 3.0.3)'; \
         echo 'pasv_enable=YES'; \
         echo 'pasv_min_port=21100'; \
         echo 'pasv_max_port=21110'; \
       } > /etc/vsftpd.conf

# --- HTTP (80) - a "hidden" path only referenced by robots.txt --------------
RUN mkdir -p /var/www/html/internal-backup \
    && printf '<html><body><h1>Example Corp - Internal Portal</h1></body></html>\n' > /var/www/html/index.html \
    && printf 'User-agent: *\nDisallow: /internal-backup/\n' > /var/www/html/robots.txt \
    && printf 'FLAG{robots_txt_disclosure}\n' > /var/www/html/internal-backup/flag.txt

# --- SMB (139/445) - a world-readable guest share ----------------------------
RUN mkdir -p /srv/samba/public \
    && printf 'db_host=127.0.0.1\ndb_user=svc_reporting\ndb_password=FLAG{smb_share_exposed}\n' > /srv/samba/public/network-notes.txt \
    && chmod -R a+rX /srv/samba/public \
    && { \
         echo '[global]'; \
         echo '   workgroup = WORKGROUP'; \
         echo '   server string = fileserver'; \
         echo '   security = user'; \
         echo '   map to guest = Bad User'; \
         echo '   guest account = nobody'; \
         echo '   server min protocol = SMB2'; \
         echo ''; \
         echo '[public]'; \
         echo '   path = /srv/samba/public'; \
         echo '   guest ok = yes'; \
         echo '   read only = yes'; \
         echo '   browsable = yes'; \
       } > /etc/samba/smb.conf

# --- SSH (22) - real sshd, no valid credentials, banner-only ----------------
RUN ssh-keygen -A

# 3306/tcp is deliberately never opened - nothing installed listens there, so
# a scan reports it closed exactly like this session's own teaching example.

RUN printf '#!/bin/bash\nset -e\nservice ssh start\nservice vsftpd start\nservice smbd start\nservice nmbd start\nservice apache2 start\nexec tail -f /dev/null\n' \
    > /usr/local/bin/start-services.sh \
    && chmod +x /usr/local/bin/start-services.sh

EXPOSE 21 22 80 139 445
CMD ["/usr/local/bin/start-services.sh"]
