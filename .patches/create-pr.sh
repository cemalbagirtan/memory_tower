#!/usr/bin/env bash
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT"

usage() {
  cat <<EOF
Usage: ./.patches/create-pr.sh [git-remote-url] [branch-name]

This script will:
  - initialize a git repo if none exists
  - create a branch (default: feature/i18n-login-hero)
  - add & commit the files changed in this workspace
  - push to the provided remote (if given)
  - open a PR using the GitHub CLI if available, or print a web URL

Examples:
  ./.patches/create-pr.sh git@github.com:you/repo.git feature/i18n-login-hero
  ./.patches/create-pr.sh https://github.com/you/repo.git

EOF
}

REMOTE_URL=${1-}
BRANCH=${2:-feature/i18n-login-hero}

if [ "$REMOTE_URL" = "-h" ] || [ "$REMOTE_URL" = "--help" ]; then
  usage
  exit 0
fi

echo "Preparing commit on branch '$BRANCH'..."

# init git if necessary
if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "No git repo found — initializing local repo..."
  git init
  git symbolic-ref --short HEAD 2>/dev/null || git branch -M main || true
fi

# stage only the relevant files we changed
FILES=(App.tsx services/storageService.ts public/hero-login.svg docs/LOGIN_IMAGE.md .patches/PR_BODY.md .patches/create-pr.sh)
for f in "${FILES[@]}"; do
  if [ -f "$f" ]; then
    git add "$f"
  fi
done

git commit -m "feat(i18n+login-hero): add TR/EN support, persist language & login hero image" || echo "No changes to commit"

echo
if [ -n "$REMOTE_URL" ]; then
  if ! git remote get-url origin >/dev/null 2>&1; then
    git remote add origin "$REMOTE_URL"
    echo "Added remote origin -> $REMOTE_URL"
  fi
  git checkout -B "$BRANCH"
  git push -u origin "$BRANCH"
  echo "Pushed branch $BRANCH to origin"

  if command -v gh >/dev/null 2>&1; then
    echo "Creating PR using gh..."
    gh pr create --base main --head "$BRANCH" --title "feat(i18n+login-hero): add TR/EN support, persist language & login hero image" --body-file ./.patches/PR_BODY.md
  else
    repo=$(git remote get-url origin | sed -E 's/(:\/\/|git@)github.com[/:]//; s/\.git$//')
    echo
    echo "gh CLI not found. Create a PR manually:"
    echo "https://github.com/$repo/compare/main...$BRANCH?expand=1"
  fi
else
  echo "No remote URL provided. To push & open a PR run:"
  echo "  git checkout -B $BRANCH"
  echo "  git push -u origin $BRANCH"
  echo "Then create a PR with the title:\n  feat(i18n+login-hero): add TR/EN support, persist language & login hero image"
fi

echo "Done."