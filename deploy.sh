#!/usr/bin/env bash
# runs on the server: ./deploy.sh <commit>
# github actions calls it over ssh with a key that can run only this script
set -euo pipefail

COMPOSE_FILE=docker-compose.prod.yml
# TAG of the version that is running now
RELEASE_FILE=.release
# every service that keeps running. start() uses --no-deps, so one missing here is never started
LONG_RUNNING=(postgres redis backend frontend caddy)
# the previous version. global, because the exit trap also needs it
old=""

compose() {
  docker compose -f "$COMPOSE_FILE" --env-file .env.production "$@"
}

# --no-deps: the migration has already run, don't run it again
start() {
  compose up -d --no-build --no-deps --wait --wait-timeout 120 "${LONG_RUNNING[@]}"
}

# without a restart, so the site stays available
reload_caddy() {
  compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile
}

# keeps the current and the previous version
remove_old_images() {
  docker image ls --format '{{.Repository}}:{{.Tag}}' |
    grep -E "^${REGISTRY:-ghcr.io/execute-e}/mediarate-(migrate|backend|frontend):" |
    grep -vE ":($1|${2:-none})$" |
    xargs -r docker image rm >/dev/null || true
}

main() {
  cd "$(dirname "$(readlink -f "$0")")"

  local new="${1:-${SSH_ORIGINAL_COMMAND:-}}"
  if [[ ! "$new" =~ ^[0-9a-f]{40}$ ]]; then
    echo "Usage: deploy.sh <full commit hash>" >&2
    exit 1
  fi

  exec 9>.deploy.lock
  flock -n 9 || { echo "Another deploy is running" >&2; exit 1; }

  if [[ -f "$RELEASE_FILE" ]]; then old="$(cat "$RELEASE_FILE")"; fi

  git fetch -q origin main
  if ! git merge-base --is-ancestor "$new" origin/main; then
    echo "$new is not in main" >&2
    exit 1
  fi

  # from here until the new containers start, a failure leaves the old version running
  trap 'if [[ -n "$old" ]]; then git checkout -q --detach "$old"; fi' EXIT
  git checkout -q --detach "$new"
  export TAG="$new"

  echo "Downloading $new"
  compose pull -q
  compose run --rm --no-deps caddy caddy validate --config /etc/caddy/Caddyfile

  echo "Running migrations"
  # redis too: the backend needs it as soon as it starts
  compose up -d --no-build --wait postgres redis
  if ! compose run --rm --no-deps migrate; then
    cat >&2 <<HINT
The migration failed, the old version is still running.
Some of its statements may have been applied: check the tables and undo them.
Until you mark the migration as rolled back, prisma blocks every next deploy:
  TAG=$new docker compose -f $COMPOSE_FILE --env-file .env.production run --rm --no-deps migrate pnpm prisma migrate resolve --rolled-back MIGRATION_FOLDER
HINT
    exit 1
  fi

  echo "Starting the new version"
  if start && reload_caddy; then
    echo "$new" >"$RELEASE_FILE"
    trap - EXIT
    remove_old_images "$new" "$old"
    echo "Done"
    return
  fi

  echo "The new version did not start" >&2
  compose logs --tail 30 backend frontend caddy >&2 || true
  if [[ -z "$old" ]]; then
    echo "There is no previous version to return to" >&2
    exit 1
  fi

  # the tables stay migrated: only the code goes back
  echo "Returning to $old" >&2
  git checkout -q --detach "$old"
  export TAG="$old"
  start
  reload_caddy
  exit 1
}

# everything is in functions, so bash has read the whole file
# before git checkout replaces it
main "$@"
exit
