#!/usr/bin/env bash
# Installs or updates the calendar service on the owner's server. Safe to run again.
# Usage: infra/calendar/install.sh [ssh host]
#
# Each project of the server has its own file in /etc/caddy/sites/, and this one only writes
# its own. Create the DNS record first, so Caddy can get the certificate.
set -euo pipefail
host="${1:-vps}"
cd "$(dirname "$0")/../.."

stage="$(ssh "$host" mktemp -d)"
scp -q scripts/sync-calendar.mjs scripts/airbnb-feed.mjs infra/calendar/residence-calendar.{caddy,service,timer} "$host:$stage/"
ssh "$host" sudo bash -s -- "$stage" <<'REMOTE'
set -euo pipefail
stage="$1"
trap 'rm -r -- "$stage"' EXIT
app=/opt/residence-calendar
settings=/etc/residence-calendar.env
bun_version=1.5.0
bun_sha256=a88270d43012c3dd0bf41f1977af753851c383b179c889ae1dba822c43533b8e

# Check our file together with the other sites before anything changes: a mistake here
# would stop them too. Caddy opens its logs during the check, so it runs as its own user.
chmod 0755 "$stage"
cp -r /etc/caddy "$stage/caddy"
cp "$stage/residence-calendar.caddy" "$stage/caddy/sites/"
chown -R root:caddy "$stage/caddy"
chmod -R u=rwX,g=rX,o= "$stage/caddy"
if ! sudo -u caddy caddy validate --config "$stage/caddy/Caddyfile" >"$stage/check.log" 2>&1; then
  tail -n 1 "$stage/check.log" >&2
  echo "Caddy refuses the settings. Nothing was installed." >&2
  exit 1
fi

id residence-calendar >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin residence-calendar
install -d -m 0755 "$app"
if [[ "$("$app/bun" --version 2>/dev/null || true)" != "$bun_version" ]]; then
  curl -fsSL -o "$stage/bun.zip" "https://github.com/oven-sh/bun/releases/download/bun-v$bun_version/bun-linux-x64.zip"
  echo "$bun_sha256  $stage/bun.zip" | sha256sum --check --quiet
  python3 -I -m zipfile -e "$stage/bun.zip" "$stage"
  install -m 0755 "$stage/bun-linux-x64/bun" "$app/bun"
fi
install -m 0644 "$stage/sync-calendar.mjs" "$stage/airbnb-feed.mjs" "$app/"
install -m 0644 "$stage/residence-calendar.service" "$stage/residence-calendar.timer" /etc/systemd/system/
install -m 0644 "$stage/residence-calendar.caddy" /etc/caddy/sites/
if [[ ! -e "$settings" ]]; then
  install -m 0600 /dev/null "$settings"
  grep -oE 'AIRBNB_[A-Z0-9_]+' "$app/airbnb-feed.mjs" | sed 's/$/=/' > "$settings"
fi
systemctl daemon-reload
systemctl reload caddy

if grep -qE '=\s*$' "$settings"; then
  echo "Installed. Fill in $settings, then run this again to start the timer."
else
  systemctl enable --now residence-calendar.timer
  systemctl start residence-calendar.service
  echo "Installed and running. Next copy:"
  systemctl list-timers --no-pager residence-calendar.timer | sed -n 2p
fi
REMOTE
