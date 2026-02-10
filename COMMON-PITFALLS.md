# Common Pitfalls & Solutions

**Schnellreferenz für häufige Fehler bei der Entwicklung mit diesem Template.**

---

## 1. Database Init Failure (ENOENT)

**Symptom:**
```
ENOENT: no such file or directory, open '.../data/db.json'
```

**Ursache:** Parent-Verzeichnis fehlt, lowdb crasht beim Schreiben

**Fix:** In `Database.init()`:
```typescript
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

async init() {
  await mkdir(dirname(this.dbPath), { recursive: true });
  // Dann erst DB initialisieren
}
```

**Validation:**
```bash
pnpm --filter @app/database test:init
# Muss "✅ All database operations work!" zeigen
```

---

## 2. Build Passes in Dev, Fails in Production

**Symptom:** `pnpm dev` funktioniert, aber `pnpm -r build` schlägt fehl

**Ursache:** Dev-Tools (tsx/ts-node) ignorieren TypeScript-Fehler, `tsc` nicht

**Fix:** IMMER `pnpm -r build` vor Feature-Abschluss ausführen

```bash
pnpm -r build  # Muss grün sein!
```

---

## 3. TypeScript TS6133 - Unused Variables

**Symptom:**
```
error TS6133: 'x' is declared but never used
```

**Lösungen:**

```typescript
// Option 1: Variable nutzen
import { BadRequestError } from './errors.js';
throw new BadRequestError('failed');

// Option 2: Prefix mit _
import { BadRequestError as _BadRequestError } from './errors.js';

// Option 3: Import löschen
```

---

## 4. TypeScript TS2742 - Router Type Inference

**Symptom:**
```
error TS2742: The inferred type of 'router' cannot be named
```

**Fix:** Explizite Type-Annotation
```typescript
import type { Router } from 'express';
export const router: Router = Router();
```

---

## 5. Database Path - process.cwd() vs __dirname

**Symptom:** Daten landen in `packages/api/data/` statt `packages/database/data/`

**Ursache:** `process.cwd()` gibt Verzeichnis des API-Servers zurück, nicht des Database-Packages

**Fix:** `__dirname`-relative Pfade nutzen
```typescript
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../data/db.json');
// → packages/database/data/db.json ✅
```

**Warum wichtig:** Hot-Swap funktioniert nur wenn CODE + DATEN zusammen sind

---

## 6. ES Module - require is not defined

**Symptom:**
```
ReferenceError: require is not defined in ES module scope
```

**Ursache:** CommonJS-Pattern in ES Module

**Fix:**
```typescript
// ❌ FALSCH
if (require.main === module) { startServer(); }

// ✅ KORREKT - Direkt starten
app.listen(PORT);

// ✅ KORREKT - Mit Conditional
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}
```

---

## Quick Reference Tabelle

| Fehler | Symptom | Schnell-Fix |
|--------|---------|-------------|
| ENOENT | `no such file or directory` | `mkdir(dirname(path), { recursive: true })` |
| TS6133 | `declared but never used` | Variable nutzen, `_` prefix, oder löschen |
| TS2742 | `inferred type cannot be named` | Explizite Type-Annotation |
| Build fails | Dev OK, Build nicht | `pnpm -r build` ausführen |
| Wrong data path | Daten in api/ statt database/ | `__dirname` statt `process.cwd()` |
| require undefined | CommonJS in ES Module | Direkt starten oder `import.meta.url` |

---

**Siehe auch:**
- [CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md) - Alle Code-Patterns
- [VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md) - Vollständige Validation-Checkliste
