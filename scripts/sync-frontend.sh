#!/usr/bin/env bash
set -euo pipefail

# Idempotent, allowlist-enforced frontend sync from U-jjwal/Collage-Coding-Plateform-Frontend
FRONTEND_REPO_URL="${FRONTEND_REPO_URL:-https://github.com/U-jjwal/Collage-Coding-Plateform-Frontend.git}"
FRONTEND_REF="${1:-main}"
STATE_FILE=".github/frontend-sync-state.json"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

git clone --depth 1 --branch "$FRONTEND_REF" "$FRONTEND_REPO_URL" "$TMP_DIR/fe"
SRC_SHA="$(git -C "$TMP_DIR/fe" rev-parse HEAD)"

if [ -f "$STATE_FILE" ] && grep -q "\"lastSyncedSha\": \"$SRC_SHA\"" "$STATE_FILE"; then
  echo "Already synced at $SRC_SHA; nothing to do."
  exit 0
fi

# Explicit allowlist of synchronized frontend paths (preserves monorepo-only files like client/vercel.json)
ALLOWLIST=(
  "src"
  "public"
  "tests"
  "index.html"
  "package.json"
  "package-lock.json"
  "vite.config.js"
  "tailwind.config.js"
  "postcss.config.js"
  ".oxlintrc.json"
)

for item in "${ALLOWLIST[@]}"; do
  if [ -e "$TMP_DIR/fe/$item" ]; then
    rm -rf "client/$item"
    cp -a "$TMP_DIR/fe/$item" "client/$item"
  fi
done

mkdir -p .github
cat > "$STATE_FILE" <<EOF
{
  "sourceRepo": "U-jjwal/Collage-Coding-Plateform-Frontend",
  "sourceRef": "$FRONTEND_REF",
  "lastSyncedSha": "$SRC_SHA",
  "syncedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

echo "Synchronized frontend SHA $SRC_SHA into client/ (allowlist enforced)."
