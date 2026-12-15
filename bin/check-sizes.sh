#!/usr/bin/env bash
# Fail when the release zip or the front-end assets grow past the budget.
#
# Measured on the 1.0.2 tree with the theme-preset stylesheet (bytes):
#   assets/js   12432   limit 16384  (16 KiB, about 32% of headroom)
#   assets/css   8708   limit 11264  (11 KiB, about 29% of headroom)
#   release zip 39423   limit 50176  (49 KiB, about 27% of headroom)
#
# The asset limits are the sum of every file under that directory in the
# release tree. The zip is the .distignore build: juanma-floating-toc-<version>.zip
# with a top-level folder juanma-floating-toc/. The version comes from AFTOC_VERSION.
set -euo pipefail

cd "$(dirname "$0")/.."

js_limit=16384
css_limit=11264
zip_limit=50176

dest="build/juanma-floating-toc"
version="$(sed -n "s/^define( 'AFTOC_VERSION', '\\([^']*\\)' );/\\1/p" juanma-floating-toc.php)"
if [ -z "$version" ]; then
	echo "Could not read AFTOC_VERSION from juanma-floating-toc.php" >&2
	exit 1
fi
archive="build/juanma-floating-toc-${version}.zip"

bash bin/build-plugin.sh "$dest"
rm -f "$archive"
(
	cd build
	zip -qr "juanma-floating-toc-${version}.zip" juanma-floating-toc
)

sum_dir() {
	find "$1" -type f -printf '%s\n' | awk '{s+=$1} END {print s+0}'
}

js_bytes="$(sum_dir "$dest/assets/js")"
css_bytes="$(sum_dir "$dest/assets/css")"
zip_bytes="$(wc -c < "$archive" | tr -d ' ')"

fail=0
report() {
	local name="$1" actual="$2" limit="$3"
	if [ "$actual" -gt "$limit" ]; then
		echo "FAIL ${name}: ${actual} bytes exceeds limit ${limit} bytes" >&2
		fail=1
	else
		echo "ok   ${name}: ${actual} bytes (limit ${limit})"
	fi
}

report "assets/js" "$js_bytes" "$js_limit"
report "assets/css" "$css_bytes" "$css_limit"
report "release zip" "$zip_bytes" "$zip_limit"

exit "$fail"
