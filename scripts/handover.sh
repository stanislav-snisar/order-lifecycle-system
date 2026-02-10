#!/bin/bash
#
# Template Handover Script
#
# Entfernt ALLE Template-spezifischen Dateien für saubere Projekt-Übergabe.
# Nach Ausführung bleibt nur die entwickelte App ohne Template-Spuren.
# README.md wird automatisch als Projekt-README neu generiert.
#
# Usage:
#   pnpm handover          # Interaktiv mit Bestätigung
#   pnpm handover --force  # Ohne Bestätigung
#

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Template Handover - Cleanup Script               ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Liste der zu löschenden Dateien (11 MD-Dateien + 2 Config)
FILES_TO_DELETE=(
    "CLAUDE.md"
    "AGENT.md"
    "AGENT-SETUP.md"
    "AGENT-FEATURE.md"
    "PROJECT-RULES.md"
    "WORKFLOW-MODES.md"
    "COMMON-PITFALLS.md"
    "ADR-Template.md"
    "ROADMAP.md"
    "WORKLOG.md"
    "WORKLOG-ARCHIVED.md"
    ".mcp.json"
    ".env.example"
)

DIRS_TO_DELETE=(
    ".claude"
    "scripts"
    "Template rework"
)

# Zähle was gelöscht wird
file_count=0
dir_count=0

echo -e "${YELLOW}Folgende Dateien werden gelöscht:${NC}"
for file in "${FILES_TO_DELETE[@]}"; do
    if [ -f "$file" ]; then
        echo "  - $file"
        ((file_count++))
    fi
done

echo ""
echo -e "${YELLOW}Folgende Verzeichnisse werden gelöscht:${NC}"
for dir in "${DIRS_TO_DELETE[@]}"; do
    if [ -d "$dir" ]; then
        echo "  - $dir/"
        ((dir_count++))
    fi
done

echo ""
echo -e "${YELLOW}Weitere Aktionen:${NC}"
echo "  - package.json: Template-Scripts entfernen (setup, validate, handover)"
echo "  - README.md: Automatisch als Projekt-README neu generieren"

echo ""
echo -e "${GREEN}Was bleibt erhalten:${NC}"
echo "  - packages/ (App-Code)"
echo "  - package.json (bereinigt), pnpm-workspace.yaml, tsconfig.base.json"
echo "  - .gitignore, LICENSE, .git/"
echo ""

# Bestätigung (außer bei --force)
if [ "$1" != "--force" ]; then
    echo -e "${RED}WARNUNG: Diese Aktion kann nicht rückgängig gemacht werden!${NC}"
    echo ""
    read -p "Fortfahren? (y/N) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Abgebrochen."
        exit 1
    fi
fi

echo ""
echo -e "${BLUE}Starte Cleanup...${NC}"
echo ""

# 1. Template-Dokumentation löschen
echo "📄 Entferne Template-Dateien..."
for file in "${FILES_TO_DELETE[@]}"; do
    if [ -f "$file" ]; then
        rm -f "$file"
        echo "   ✓ $file"
    fi
done

# 2. .claude Verzeichnis löschen
echo ""
echo "📁 Entferne .claude/ Verzeichnis..."
if [ -d ".claude" ]; then
    rm -rf .claude/
    echo "   ✓ .claude/"
fi

# 3. Template rework Verzeichnis löschen
echo ""
echo "📁 Entferne Template rework/ Verzeichnis..."
if [ -d "Template rework" ]; then
    rm -rf "Template rework/"
    echo "   ✓ Template rework/"
fi

# 4. package.json bereinigen
echo ""
echo "📦 Bereinige package.json..."
if command -v jq &> /dev/null; then
    jq 'del(.scripts.validate) | del(.scripts.handover) | del(.scripts.setup)' package.json > package.json.tmp && mv package.json.tmp package.json
    echo "   ✓ Template-Scripts entfernt (setup, validate, handover)"
else
    echo -e "   ${YELLOW}⚠️  jq nicht installiert - bitte manuell 'setup', 'validate' und 'handover' aus package.json entfernen${NC}"
fi

# 5. README.md automatisch als Projekt-README generieren
echo ""
echo "📝 Generiere Projekt-README..."

# Paketnamen aus packages/ erkennen
PACKAGES=""
for pkg_dir in packages/*/; do
    if [ -d "$pkg_dir" ]; then
        pkg_name=$(basename "$pkg_dir")
        PACKAGES="$PACKAGES $pkg_name"
    fi
done

cat > README.md << 'READMEEOF'
# Projekt

## Installation

```bash
pnpm install
pnpm dev
```

## Entwicklung

```bash
pnpm dev                                  # Alle Services parallel starten
pnpm -r build                             # Alle Packages bauen
pnpm test                                 # Tests ausführen
```

### Einzelne Services

```bash
pnpm --filter @app/api dev               # Backend (Port 3001)
pnpm --filter @app/frontend dev          # Frontend (Port 3000)
pnpm --filter @app/routes-portal dev     # Admin-Portal (Port 3002)
```

## Architektur

```
packages/
├── openapi/          → API-Spezifikation (OpenAPI 3.0)
├── database/         → Datenbank
├── api/              → Backend API (Port 3001)
├── frontend/         → Web-App (Port 3000)
└── routes-portal/    → Admin-Dashboard (Port 3002)
```

## Umgebungsvariablen

Erstelle eine `.env.local` Datei im Root:

```bash
# Ports
FRONTEND_PORT=3000
API_PORT=3001
PORTAL_PORT=3002

# Backend
DATABASE_TYPE=json
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:3001

# Portal
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Lizenz

MIT
READMEEOF

echo "   ✓ README.md"

# 6. scripts/ Verzeichnis löschen (als letztes, da dieses Script darin liegt!)
echo ""
echo "📜 Entferne scripts/ Verzeichnis..."
if [ -d "scripts" ]; then
    rm -rf scripts/
    echo "   ✓ scripts/"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              ✅ Template Cleanup abgeschlossen!            ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}Das Projekt ist bereit für die Übergabe!${NC}"
echo ""
