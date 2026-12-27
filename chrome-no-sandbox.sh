#!/bin/sh
# Headless Chrome wrapper for GitHub Actions runners (and Luna's VM):
# adds --no-sandbox so Chrome starts in container/root-like environments.
for b in google-chrome google-chrome-stable chromium chromium-browser; do
  if command -v "$b" >/dev/null 2>&1; then
    exec "$b" --no-sandbox --disable-dev-shm-usage "$@"
  fi
done
echo "no Chrome/Chromium found on PATH" >&2
exit 1
