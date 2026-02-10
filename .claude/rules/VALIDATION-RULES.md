# Validation Rules

## Pre-Delivery Checklist

Diese Regeln MÜSSEN vor "Feature fertig" erfüllt sein. **Alle Checkboxen müssen ✅ sein!**

---

## 🔨 Build & Compilation

- [ ] **`pnpm install`** läuft ohne Fehler
- [ ] **`pnpm -r build`** läuft ohne Fehler
- [ ] **`pnpm -r typecheck`** läuft ohne Fehler (falls implementiert)
- [ ] Keine **TS6133** Errors (unused variables)
- [ ] Keine **TS2742** Errors (type inference)

### Häufige Fixes

**TS6133 (Unused Variables):**
```typescript
// Fix: Nutzen, Prefix mit _, oder löschen
throw new BadRequestError('failed');           // Nutzen
import { X as _X } from './x.js';             // Prefix
```

**TS2742 (Type Inference):**
```typescript
import type { Router } from 'express';
export const router: Router = Router();       // Expliziter Typ
```

---

## 🗄️ Database

- [ ] **`pnpm --filter @app/database build`** ist ✅
- [ ] **`pnpm --filter @app/database test:init`** ist ✅
  - Output zeigt: `✅ All database operations work!`
- [ ] `data/` Ordner wird **automatisch erstellt** (mkdir recursive)

### Häufiger Fehler: ENOENT

**Fix**: In Database-Klasse
```typescript
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

async init() {
  await mkdir(dirname(this.dbPath), { recursive: true });
}
```

---

## 🚀 Server Start

- [ ] **Backend startet**: `pnpm --filter @app/api dev`
  - Console zeigt: `Server läuft auf Port 3001`
  - **Keine Errors** im Output
- [ ] **Health-Check funktioniert**:
  ```bash
  curl http://localhost:3001/api/v1/health
  ```
  - Response: `{"status":"ok"}` (200 OK)

---

## 🎨 Frontend Start

- [ ] **Frontend startet**: `pnpm --filter @app/frontend dev`
  - Console zeigt: `Local: http://localhost:3000`
  - **Keine roten Errors** in Terminal
- [ ] **Browser lädt**: http://localhost:3000
  - Seite lädt ohne weiße Seite/Crash
  - **Keine roten Errors** in Browser-Console (F12)
  - UI-Komponenten werden angezeigt

---

## 🌐 Chrome MCP UI-Validation (EMPFOHLEN)

**Voraussetzung:** Chrome Browser geöffnet + `.mcp.json` im Projekt (bereits im Template enthalten)

Falls Chrome MCP verfügbar, führe automatisierte UI-Tests durch **BEVOR** du den User fragst:

### 1. Seite laden & Snapshot
```
navigate_page → http://localhost:3000
take_snapshot
```
- [ ] Seite lädt ohne Fehler
- [ ] UI-Elemente werden angezeigt

### 2. Console-Errors prüfen
```
list_console_messages(types=["error", "warn"])
```
- [ ] Keine JavaScript-Errors in Console
- [ ] Keine kritischen Warnings

### 3. Network-Requests prüfen
```
list_network_requests(resourceTypes=["xhr", "fetch"])
```
- [ ] API-Calls erfolgreich (200 OK)
- [ ] Keine Failed Requests

### 4. Hauptfunktion testen (interaktiv)
Nutze `click`, `fill`, `take_snapshot` für CRUD-Flow:
- [ ] Element erstellen → prüfe ob erscheint
- [ ] Element bearbeiten → prüfe ob aktualisiert
- [ ] Element löschen → prüfe ob verschwunden

### 5. Bei Fehlern: Screenshot
```
take_screenshot(filePath=".claude/validation/error-screenshot.png")
```

**Fallback:** Falls MCP nicht verfügbar → manueller User-Test (bisheriger Workflow)

---

## 🧪 Functional Tests

- [ ] **Hauptfunktion manuell getestet**
  - Beispiel Todo-App: Erstellen → Anzeigen → Markieren → Löschen
- [ ] **Daten werden persistiert**
  ```bash
  cat packages/database/data/db.json
  ```
  - Datei existiert und enthält erstellte Daten
- [ ] **UI zeigt Daten korrekt**
  - Items erscheinen, Updates sichtbar, Löschen funktioniert

---

## 📝 Documentation

- [ ] **ROADMAP.md**: Alle Tasks als ✅ markiert
- [ ] **WORKLOG.md**: Implementation dokumentiert
- [ ] Keine `TODO` Comments im Code
- [ ] Keine `console.log()` Debug-Statements

---

## 🎯 Final Validation

- [ ] **`pnpm validate`** läuft durch
  - Database Test ✅
  - Build ✅
  - Type-Check ✅

---

## ⚠️ Wichtig für KI-Agenten

**Wenn auch nur EINER dieser Punkte ❌ ist:**
- Feature ist NICHT fertig
- NICHT "Die App ist fertig" sagen
- Fehlende Punkte abarbeiten

**Bei Problemen:** Siehe [COMMON-PITFALLS.md](../../COMMON-PITFALLS.md)

---

## Enforcement

Diese Regeln werden durch Hooks automatisch geprüft:

- **PreToolUse Hook**: Blockiert "Feature abschließen" wenn Checks nicht ✅
- **PostToolUse Hook**: Erinnert an Build/Test nach Code-Änderungen

Konfiguration: `.claude/rules/enforcement-rules.json`
