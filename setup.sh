#!/bin/bash
# setup.sh — Quick start script for local development

set -e

echo "🍛 Setting up Warung Selera Nusantara..."
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js 20+."
  exit 1
fi

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
  echo "⚠️  PostgreSQL CLI not found. Make sure PostgreSQL is running."
fi

echo "📦 Installing backend dependencies..."
cd backend
npm install
echo ""

echo "🗄️  Setting up database..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "📝 Created backend/.env from example. Please update DATABASE_URL."
  echo "   Default: postgresql://postgres:password@localhost:5432/warung_selera"
fi

npx prisma generate
npx prisma migrate dev --name init 2>/dev/null || npx prisma db push
npx ts-node prisma/seed.ts
echo ""

echo "🎨 Installing frontend dependencies..."
cd ../frontend
npm install
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "📝 Created frontend/.env.local from example."
fi
echo ""

echo "✅ Setup complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 To start development:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend && npm run dev"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend && npm run dev"
echo ""
echo "📱 URLs:"
echo "  Website:  http://localhost:3000"
echo "  Admin:    http://localhost:3000/admin"
echo "  API:      http://localhost:5000"
echo ""
echo "🔑 Admin credentials:"
echo "  Email:    admin@warungselera.id"
echo "  Password: admin123"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
