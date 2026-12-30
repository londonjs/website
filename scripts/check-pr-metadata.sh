#!/usr/bin/env bash
# Check a pull request's commits and title for internal references.
# Usage: scripts/check-pr-metadata.sh <base sha> <head sha> <pull request title>
# Public history must carry no work-item IDs, machine names, attribution
# stamps or AI co-author trailers. The title may start with one "[ST-n] ".
set -u
base="$1"
head="$2"
title="$3"
fail=0
for ref in "$base" "$head"; do
  if ! git rev-parse --verify --quiet "$ref^{commit}" >/dev/null; then
    echo "cannot find commit '$ref'; check out the full history first"
    exit 2
  fi
done
machine='mac-mini|mac-primary|claude-code-mac'
while IFS=$'\t' read -r sha author email; do
  if printf '%s %s\n' "$author" "$email" | grep -qiE "$machine|noreply@anthropic\.com|\.local$"; then
    echo "commit $sha: author '$author <$email>' looks like an unset or machine identity. Set a real email with git config user.email, then rewrite the commit (see CONTRIBUTING.md, 'Commit and title rules')"
    fail=1
  fi
done < <(git log --no-merges --format='%h%x09%an%x09%ae' "$base..$head")
while IFS= read -r sha; do
  if git log -1 --format='%B' "$sha" |
    grep -qiE "\b(ST|GL)-[0-9]+\b|co-authored-by: *claude|claude-session:|noreply@anthropic\.com|$machine|\[[^]]*\|[^]]*\|"; then
    echo "commit $sha: message carries a work-item ID, machine name, attribution stamp or AI co-author trailer. Remove it and rewrite the commit (see CONTRIBUTING.md, 'Commit and title rules')"
    fail=1
  fi
done < <(git log --no-merges --format='%h' "$base..$head")
rest="${title#\[ST-}"
if [ "$rest" != "$title" ]; then
  rest="$(printf '%s' "$rest" | sed -E 's/^[0-9]+\] //')"
fi
if printf '%s' "$rest" | grep -qiE "\b(ST|GL)-[0-9]+\b|$machine"; then
  echo "pull request title carries a work-item ID or machine name. Edit the title (see CONTRIBUTING.md, 'Commit and title rules')"
  fail=1
fi
if [ "$fail" -eq 0 ]; then echo "PR metadata clean."; fi
exit "$fail"
