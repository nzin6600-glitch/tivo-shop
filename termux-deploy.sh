#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "=== TIVO SHOP: Termux Build & GitHub Deploy ==="

if [ ! -f ".env.local" ]; then
  cp .env.example .env.local
  echo "[!] Created .env.local from .env.example — fill in your Supabase & API keys."
fi

echo "[1/4] Installing dependencies..."
npm install

echo "[2/4] Verifying production build..."
npm run build

echo "[3/4] Preparing Git repository..."
if [ ! -d ".git" ]; then
  git init
  git branch -M main
fi

git add .
git commit -m "TIVO SHOP production update $(date '+%Y-%m-%d %H:%M')" || echo "Nothing new to commit."

echo "[4/4] Pushing to GitHub..."
read -p "Enter GitHub Repo URL (leave empty if origin already set): " REPO_URL
if [ -n "$REPO_URL" ]; then
  git remote remove origin 2>/dev/null || true
  git remote add origin "$REPO_URL"
fi

git push -u origin main
echo "=== DONE! Render will auto-deploy from GitHub main branch. ==="
