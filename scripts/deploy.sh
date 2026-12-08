#!/usr/bin/env bash
set -euo pipefail
project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
web_dir=/var/www/txx.app/love
python3 "$project_dir/scripts/build.py"
node --check "$project_dir/src/scene.js"
node --check "$project_dir/src/weather.js"
node --check "$project_dir/src/app.js"
test -d "$web_dir"
backup_file="$project_dir/backups/index-$(date +%Y%m%d-%H%M%S-%N).html"
cp -- "$web_dir/index.html" "$backup_file"
install -m 644 "$project_dir/dist/index.html" "$web_dir/.index.html.new"
mv -- "$web_dir/.index.html.new" "$web_dir/index.html"
if ! curl --fail --silent --show-error --max-time 20 https://txx.app/love/ -o "$project_dir/dist/served.html" || ! cmp -s "$project_dir/dist/index.html" "$project_dir/dist/served.html"; then
    install -m 644 "$backup_file" "$web_dir/.index.html.new"
    mv -- "$web_dir/.index.html.new" "$web_dir/index.html"
    echo 'Publish verification failed; restored previous page.' >&2
    exit 1
fi
echo "Published: https://txx.app/love/"
echo "Previous version: $backup_file"
