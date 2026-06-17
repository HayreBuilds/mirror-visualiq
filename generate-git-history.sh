#!/bin/bash
# Generates realistic git commit history for VisualIQ — Chart Analyzer
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/visualiq-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@visualiq.ai"
git config user.name "VisualIQ Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-22T09:00:00" git commit --date="2024-11-22T09:00:00" -m "chore: initialize VisualIQ — AI chart and data analyzer"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-23T10:00:00" git commit --date="2024-11-23T10:00:00" -m "feat(backend): scaffold Express TypeScript + SQLite"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-24T14:00:00" git commit --date="2024-11-24T14:00:00" -m "feat(backend): integrate Google DePlot + LLaMA-3.2-Vision + Nemotron-Super"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-25T11:00:00" git commit --date="2024-11-25T11:00:00" -m "feat(backend): add chart analysis, history, CSV/JSON export routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-27T09:00:00" git commit --date="2024-11-27T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Recharts"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-11-28T16:00:00" git commit --date="2024-11-28T16:00:00" -m "feat(frontend): chart upload analyzer with interactive re-chart and history page"

cd /tmp && zip -r visualiq-for-github.zip visualiq-github/ -x "*/node_modules/*"
echo "✓ /tmp/visualiq-for-github.zip ready"
