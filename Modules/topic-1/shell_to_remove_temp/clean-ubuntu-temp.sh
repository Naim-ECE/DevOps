#!/usr/bin/env bash
set -euo pipefail

if ! command -v systemd-tmpfiles >/dev/null 2>&1; then
    printf 'Error: systemd-tmpfiles is not installed or not available in PATH.\n' >&2
    exit 1
fi

printf 'Cleaning temporary files according to Ubuntu systemd policies...\n'
exec sudo systemd-tmpfiles --clean
