#!/usr/bin/env bash
# Copy the release tree into a directory Plugin Check (and the size budget) can scan.
# Uses git ls-files so local caches are left out, then applies .distignore.
set -euo pipefail

cd "$(dirname "$0")/.."

dest="${1:-build/juanma-floating-toc}"
rm -rf "$dest"
mkdir -p "$dest"

python3 - "$dest" << 'PY'
import os
import shutil
import subprocess
import sys

dest = sys.argv[1]
patterns = []
with open(".distignore", encoding="utf-8") as handle:
    for line in handle:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        patterns.append(line)

def ignored(path):
    if path == "build" or path.startswith("build/"):
        return True
    for raw in patterns:
        anchored = raw.startswith("/")
        pat = raw[1:] if anchored else raw
        if pat.endswith("/"):
            pat = pat[:-1]
        if anchored:
            if path == pat or path.startswith(pat + "/"):
                return True
            continue
        parts = path.split("/")
        for index in range(len(parts)):
            sub = "/".join(parts[index:])
            name = parts[index]
            if sub == pat or sub.startswith(pat + "/") or name == pat:
                return True
    return False

listed = subprocess.check_output(["git", "ls-files", "-z"])
for raw in listed.split(b"\0"):
    if not raw:
        continue
    path = raw.decode()
    if ignored(path):
        continue
    target = os.path.join(dest, path)
    parent = os.path.dirname(target)
    if parent:
        os.makedirs(parent, exist_ok=True)
    shutil.copy2(path, target)
PY

echo "Built ${dest}"
