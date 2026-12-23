#!/usr/bin/env bash
# Build and rsync dist/ to the server. Usage: scripts/deploy.sh [--dry-run]
set -euo pipefail
cd "$(dirname "$0")/.."

dry_run=()
case "${1:-}" in
  "") ;;
  --dry-run|-n) dry_run=(--dry-run) ;;
  *) echo "usage: $0 [--dry-run]" >&2; exit 2 ;;
esac

if [[ ! -f .env.deploy ]]; then
  echo "error: .env.deploy not found. Copy .env.deploy.example to .env.deploy and fill it in." >&2
  exit 1
fi
set -a; source .env.deploy; set +a
for var in DEPLOY_USER DEPLOY_HOST DEPLOY_PATH; do
  if [[ -z "${!var:-}" ]]; then echo "error: $var is not set in .env.deploy" >&2; exit 1; fi
done

npm run sync:version
npm run build
rsync -avz --delete --checksum "${dry_run[@]}" dist/ "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
[[ ${#dry_run[@]} -gt 0 ]] && echo "dry run: nothing was changed on the server."
exit 0
