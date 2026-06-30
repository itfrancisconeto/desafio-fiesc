#!/bin/sh
set -e

if [ ! -d node_modules ] || [ ! -f node_modules/.package-lock.json ]; then
  npm install
fi

npm run dev -- --host 0.0.0.0 --port 3000
