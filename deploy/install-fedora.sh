#!/usr/bin/env bash
set -euo pipefail

if (( EUID != 0 )); then
    printf '%s\n' 'Run this installer with sudo on Fedora.' >&2
    exit 1
fi

source_dir=$(cd -- "$(dirname -- "$0")" && pwd)
name=disneyland-site
backup=disneyland-site-before-auto-deploy
preview=disneyland-site-install-check
user=disneyland-deploy
state=/var/lib/disneyland-deploy
config=/etc/disneyland-deploy/nginx.conf
helper=/usr/local/libexec/disneyland-deploy/update-fedora.py
label=deployment=disneyland-fedora-timer
origin=http://127.0.0.1:8009
engine=(env -u DOCKER_HOST -u DOCKER_CONTEXT /usr/bin/docker --host unix:///var/run/docker.sock)

exec 8>/run/lock/disneyland-deploy-install.lock
flock -x 8
systemctl is-active --quiet docker.service

existing_label=$("${engine[@]}" inspect --type container --format '{{index .Config.Labels "deployment"}}' "$name")
if [[ "$existing_label" == disneyland-fedora-timer ]]; then
    systemctl start disneyland-deploy.service
    systemctl enable --now disneyland-deploy.timer
    exit 0
fi

ports=$("${engine[@]}" inspect --format '{{json .NetworkSettings.Ports}}' "$name")
if [[ "$ports" != *'"HostIp":"127.0.0.1","HostPort":"8009"'* ]]; then
    printf '%s\n' 'The existing container does not match the Disneyland origin on port 8009.' >&2
    exit 1
fi
if "${engine[@]}" container inspect "$backup" >/dev/null 2>&1 || "${engine[@]}" container inspect "$preview" >/dev/null 2>&1; then
    printf '%s\n' 'A previous migration container exists. Inspect it before retrying.' >&2
    exit 1
fi

image=$("${engine[@]}" inspect --format '{{.Image}}' "$name")
if ! id "$user" >/dev/null 2>&1; then
    useradd --system --user-group --home-dir "$state" --shell /usr/sbin/nologin "$user"
fi
install -d -o "$user" -g "$user" -m 0755 "$state"
install -d -m 0755 /etc/disneyland-deploy /usr/local/libexec/disneyland-deploy
install -m 0644 "$source_dir/disneyland-nginx.conf" "$config"
install -m 0644 "$source_dir/update-fedora.py" "$helper"
install -m 0644 "$source_dir/disneyland-deploy.service" "$source_dir/disneyland-deploy.timer" /etc/systemd/system/
systemd-analyze verify /etc/systemd/system/disneyland-deploy.service /etc/systemd/system/disneyland-deploy.timer
systemctl daemon-reload

updater=(runuser -u "$user" -- env "STATE_DIRECTORY=$state" /usr/bin/python3 "$helper")
"${updater[@]}" seed

container_args=(
    --read-only --tmpfs /tmp:rw,noexec,nosuid,nodev,size=16m,mode=1777
    --cap-drop ALL --security-opt no-new-privileges --label "$label"
    --volume "$state/public:/srv/disneyland:ro,z"
    --volume "$config:/etc/nginx/conf.d/default.conf:ro,z"
)

renamed=false
cleanup() {
    local status=$?
    trap - EXIT INT TERM
    "${engine[@]}" rm -f "$preview" >/dev/null 2>&1 || true
    if (( status != 0 )) && [[ "$renamed" == true ]]; then
        printf '%s\n' 'Restoring the original Disneyland container.' >&2
        systemctl disable --now disneyland-deploy.timer >/dev/null 2>&1 || true
        "${engine[@]}" rm -f "$name" >/dev/null 2>&1 || true
        "${engine[@]}" rename "$backup" "$name" && "${engine[@]}" start "$name"
    fi
    exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

check_site() {
    local address=$1
    curl --noproxy '*' -fsS --retry 5 --retry-connrefused --retry-delay 1 --max-time 5 "$address/" >/dev/null
    "${updater[@]}" check --origin "$address"
}

"${engine[@]}" run -d --name "$preview" --publish 127.0.0.1::8080 "${container_args[@]}" "$image"
preview_address=$("${engine[@]}" port "$preview" 8080/tcp)
check_site "http://$preview_address"

"${engine[@]}" rename "$name" "$backup"
renamed=true
"${engine[@]}" stop "$backup"
"${engine[@]}" run -d --name "$name" --restart unless-stopped --publish 127.0.0.1:8009:8080 "${container_args[@]}" "$image"
check_site "$origin"

systemctl start disneyland-deploy.service
systemctl enable --now disneyland-deploy.timer
systemctl list-timers disneyland-deploy.timer --no-pager
printf '%s\n' 'Disneyland automatic deployment is active.'
