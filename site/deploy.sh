#!/usr/bin/env bash
# Liefert den fertigen Baum aus tools/build.mjs per rsync in den Docroot des Servers. Caddy, Name,
# Kopfzeilen und Zertifikat gehören dem Server-Repo (~/files/work/server, Rolle assess), dieses
# Skript liefert nur Dateien. Es baut nicht selbst: Hochgeladen wird genau der Baum, der geprüft
# wurde. Jeder echte Lauf braucht die Zustimmung des Eigentümers.
#
# Umgebung:
#   VPS_HOST     user@<server>, in der gitignorten site/deploy.local.env
#   VPS_WWW      /srv/assess/www
#   ASSESS_OUT   Baum von tools/build.mjs, Vorgabe dist/
#   DRY_RUN=1    zeigt, was rsync täte, lädt nichts hoch
set -euo pipefail
cd "$(dirname "$0")"
[ -f ./deploy.local.env ] && . ./deploy.local.env
VPS_HOST=${VPS_HOST:?VPS_HOST=user@host in site/deploy.local.env setzen}
VPS_WWW=${VPS_WWW:-/srv/assess/www}
out=${ASSESS_OUT:-../dist}

# --delete gegen einen leeren Baum leert den Docroot.
if [ ! -f "$out/index.html" ] || [ ! -f "$out/robots.txt" ] || [ ! -d "$out/assets" ]; then
  echo "deploy.sh: kein fertiger Baum unter $out, erst node tools/build.mjs" >&2
  exit 1
fi

echo "deploy.sh: $out -> $VPS_HOST:$VPS_WWW${DRY_RUN:+ (Probelauf)}"
# Kanonische Zeile aus Playbook §3.10: --chmod ohne --no-perms, kein grep hinter rsync.
rsync -a --chmod=D755,F644 --delete --itemize-changes ${DRY_RUN:+--dry-run} "$out/" "$VPS_HOST:$VPS_WWW/"
