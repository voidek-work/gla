#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "Pulling latest changes..."
git pull origin master

echo "Installing dependencies..."
npm ci
(cd backend && npm ci --omit=dev)

if [ -f backend/.env ]; then
  set -a
  . ./backend/.env
  set +a
fi

if command -v psql >/dev/null 2>&1 && [ -n "${DB_HOST:-}" ] && [ -n "${DB_USER:-}" ] && [ -n "${DB_DATABASE:-}" ]; then
  echo "Applying database migration..."
  PGPASSWORD="${DB_PASSWORD:-}" psql -h "$DB_HOST" -p "${DB_PORT:-5432}" -U "$DB_USER" -d "$DB_DATABASE" -f backend/migrations/20261208_booking_and_chat.sql || true
fi

echo "Building project..."
npm run build

if [ -d /home/botuser/sto-batumi/dist ] && [ "$(pwd)" != "/home/botuser/sto-batumi" ]; then
  echo "Syncing dist/..."
  rsync -avz --delete dist/ /home/botuser/sto-batumi/dist/
fi

if command -v pm2 >/dev/null 2>&1; then
  echo "Reloading backend process..."
  pm2 reload sto-batumi-backend --update-env || pm2 start backend/index.js --name sto-batumi-backend
fi

echo "Deploy finished successfully!"
