#!/bin/sh
# ./look.sh out.png id [id ...]   (finds the global Playwright)
cd "$(dirname "$0")" && exec env NODE_PATH="$(dirname "$(node -e "console.log(require.resolve('playwright/package.json'))")")/.." node look.mjs "$@"
