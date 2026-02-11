#!/usr/bin/env bash
set -euo pipefail
MYDIR=$(cd "$(dirname "$0")" && pwd)
cd "$MYDIR/.."

echo "Applying feature: i18n + login hero (will overwrite these files in the working dir):"
echo "  - App.tsx\n  - services/storageService.ts\n  - public/hero-login.svg\n  - docs/LOGIN_IMAGE.md"

backup() {
  f="$1"
  if [ -f "$f" ]; then
    cp "$f" "$f.bak-$(date +%Y%m%d%H%M%S)"
    echo "backed up $f -> $f.bak-..."
  fi
}

# Overwrite files with the prepared contents
backup "App.tsx"
cat > App.tsx <<'TS'
