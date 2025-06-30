#!/bin/sh
# backend/scripts/dev-entrypoint.sh

set -e

echo "🚀 Starting Ubuntu Health Backend Development Environment..."

# Wait for database to be ready
echo "⏳ Waiting for database connection..."
until pg_isready -h ubuntu-health-postgres-dev -p 5432 -U ubuntu_health_dev; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "✅ Database is ready!"

# Run migrations
echo "🔄 Running database migrations..."
if npx prisma migrate dev; then
  echo "✅ Migrations completed successfully!"
else
  echo "❌ Migration failed!"
  exit 1
fi

# Run seeds (only if they exist and this is the first time)
echo "🌱 Running database seeds..."
if npm run prisma:seed; then
  echo "✅ Seeds completed successfully!"
else
  echo "⚠️  Seeds failed or not available (this might be normal)"
fi

# Start the development server
echo "🎯 Starting development server..."
exec npm run start:dev