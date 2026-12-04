#!/usr/bin/env bash
# Fail a PR that changes plugin code without editing the readme.txt changelog.
# Plugin code is any *.php file and anything under assets/ or languages/.
# Set NO_CHANGELOG=1 to skip (the workflow does this for the no-changelog label).
set -euo pipefail

cd "$(dirname "$0")/.."

base="${1:-}"
if [ -z "$base" ]; then
	echo "Usage: bin/check-changelog.sh <base-sha>" >&2
	exit 2
fi

if [ "${NO_CHANGELOG:-}" = "1" ]; then
	echo "Changelog check skipped (no-changelog)."
	exit 0
fi

changed="$(git diff --name-only "${base}...HEAD")"
needs=0
while IFS= read -r path; do
	[ -z "$path" ] && continue
	case "$path" in
		*.php | assets/* | languages/*)
			needs=1
			;;
	esac
done << EOF
$changed
EOF

if [ "$needs" -eq 0 ]; then
	echo "No plugin code changes. Changelog not required."
	exit 0
fi

changelog_body() {
	awk '
		/^== Changelog ==/ { on = 1 }
		on && /^== / && !/^== Changelog ==/ { exit }
		on { print }
	'
}

old_log="$(git show "${base}:readme.txt" 2>/dev/null | changelog_body || true)"
new_log="$(git show "HEAD:readme.txt" 2>/dev/null | changelog_body || true)"

if [ "$old_log" != "$new_log" ]; then
	echo "Changelog section of readme.txt was updated."
	exit 0
fi

echo "Plugin code changed (*.php, assets/, or languages/) but the readme.txt Changelog section did not." >&2
echo "Add a changelog entry, or label the pull request no-changelog." >&2
echo "Changed files:" >&2
echo "$changed" >&2
exit 1
