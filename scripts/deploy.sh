#!/usr/bin/env bash
set -euo pipefail

# Puts images that scripts/push.sh published into production, waits until they
# serve, and tells search engines about pages that changed.
#
#   scripts/deploy.sh --site 0.1.4 --ingress 0.0.4   # either one, or both

SCRIPT_DIR=$(dirname "$(readlink -f "$0")")
REGISTRY=me-west1-docker.pkg.dev/kyle-server-402706/kyle-registry

usage() {
  echo "usage: $(basename "$0") [--site <version>] [--ingress <version>]" >&2
  exit 1
}

SITE_VERSION="" INGRESS_VERSION=""
while [ $# -gt 0 ]; do
  [ $# -ge 2 ] || usage
  case "$1" in
    --site) SITE_VERSION=$2 ;;
    --ingress) INGRESS_VERSION=$2 ;;
    *) usage ;;
  esac
  shift 2
done
[ -n "$SITE_VERSION$INGRESS_VERSION" ] || usage

deploy() {
  local app=$1 version=$2
  kubectl set image "deployment/$app-deployment" "$app=$REGISTRY/$app:$version"
  kubectl rollout status "deployment/$app-deployment" --timeout=300s
}

# The proxy goes last: it is the one every request passes through.
if [ -n "$SITE_VERSION" ]; then deploy site-app-server "$SITE_VERSION"; fi
if [ -n "$INGRESS_VERSION" ]; then deploy ingress-reverse-proxy-app-server "$INGRESS_VERSION"; fi

# The release is already up, so a refusal here only warns.
echo "==> IndexNow"
node "$SCRIPT_DIR/../packages/blog-backend/scripts/indexnow.mjs" ||
  echo "  warning: search engines were not told; run indexnow.mjs again" >&2
