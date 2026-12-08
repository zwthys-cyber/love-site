#!/usr/bin/env bash
# Deploy a completed GitHub Actions artifact. No build or browser testing on the server.
set -euo pipefail
project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
artifact_html="${1:?Usage: bash scripts/deploy.sh /absolute/path/to/downloaded/dist/index.html}"
web_dir=/var/www/txx.app/love
test -s "$artifact_html"
test -d "$web_dir"
mkdir -p "$project_dir/outputs" "$project_dir/backups"
backup_file="$project_dir/backups/index-$(date +%Y%m%d-%H%M%S-%N).html"
cp -- "$web_dir/index.html" "$backup_file"
install -m 644 "$artifact_html" "$web_dir/.index.html.new"
mv -- "$web_dir/.index.html.new" "$web_dir/index.html"
if ! curl --fail --silent --show-error --max-time 20 https://txx.app/love/ -o "$project_dir/outputs/served.html" || ! cmp -s "$artifact_html" "$project_dir/outputs/served.html"; then
    install -m 644 "$backup_file" "$web_dir/.index.html.new"
    mv -- "$web_dir/.index.html.new" "$web_dir/index.html"
    echo 'Publish verification failed; restored previous page.' >&2
    exit 1
fi
echo 'Published GitHub artifact: https://txx.app/love/'
echo "Previous version: $backup_file"
