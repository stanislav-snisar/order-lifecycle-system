# Code Conventions

## ES Module Patterns

**ALLE Packages verwenden `"type": "module"`!**

### ❌ NICHT verwenden (CommonJS)
```typescript
// FALSCH - funktioniert NICHT!
if (require.main === module) {
  startServer();
}
```

### ✅ Korrekte Patterns

**Option 1: Direkt starten (EMPFOHLEN für Backend)**
```typescript
// src/index.ts
import express from 'express';

const app = express();
const PORT = process.env.API_PORT || 3001;

// Direkt starten - kein if-Block!
app.listen(PORT, () => {
  console.log(`Server läuft auf Port ${PORT}`);
});
```

**Option 2: Conditional (für Tests)**
```typescript
export const startServer = async () => {
  const app = express();
  return app.listen(PORT);
};

// Nur starten wenn direkt ausgeführt
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}
```

**Option 3: Separater Entry Point**
```typescript
// src/server.ts - Logik
export const createApp = () => {
  const app = express();
  return app;
};

// src/index.ts - Entry Point
import { createApp } from './server.js';
createApp().listen(PORT);
```

---

## File System Operations

**Ordner IMMER mit `{ recursive: true }` erstellen!**

### ❌ NICHT davon ausgehen dass Ordner existieren
```typescript
// FALSCH - crash wenn Ordner fehlt!
const db = new JSONFile('data/db.json');
```

### ✅ Ordner vorher erstellen
```typescript
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

async init() {
  const dbPath = 'data/db.json';

  // Erstelle Parent-Ordner falls nicht vorhanden
  await mkdir(dirname(dbPath), { recursive: true });

  // Jetzt sicher die Datei erstellen
  const db = new JSONFile(dbPath);
}
```

---

## Database Path Configuration

**Nutze `__dirname`-relative Paths, NICHT `process.cwd()`!**

### ❌ Problem mit process.cwd()
```typescript
// FALSCH - Daten landen wo API läuft!
const dbPath = './data/db.json';
// → packages/api/data/db.json (nicht in database/)
```

### ✅ Korrekt: __dirname-relative Paths
```typescript
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export class Database {
  constructor(dbPath = join(__dirname, '../data/db.json')) {
    this.dbPath = dbPath;
    // → packages/database/data/db.json ✅
  }
}
```

**Vorteil**:
- Hot-Swap: `rm -rf packages/database` entfernt CODE + DATEN
- Unabhängig davon wo API-Server läuft

---

## Port-Konfiguration

**Diese Ports sind FEST und dürfen NICHT geändert werden!**

| Package | Port | Konfiguration |
|---------|------|---------------|
| **Frontend** | `3000` | `vite.config.ts` → `server.port: 3000` |
| **API** | `3001` | `process.env.API_PORT \|\| 3001` |
| **Portal** | `3002` | `package.json` → `"dev": "next dev -p 3002"` |

### ❌ NIEMALS Default-Ports
- Vite Default: 5173 ❌
- Next.js Default: 3000 ❌

### ✅ IMMER Ports aus Package-README
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 3000  // ✅ Explizit setzen
  }
});
```

---

## Naming Conventions

- **Dateien**: kebab-case (`user-service.ts`)
- **Klassen**: PascalCase (`UserService`)
- **Funktionen**: camelCase (`getUserById`)
- **Konstanten**: UPPER_SNAKE_CASE (`MAX_RETRIES`)

---

## TypeScript Patterns

### Type-Safety
```typescript
// ❌ Vermeiden
const router = Router();  // Type-Inference Problem

// ✅ Explizite Typen
import type { Router } from 'express';
const router: Router = Router();
```

### Unused Imports
```typescript
// ❌ Vermeiden
import { BadRequestError } from './errors.js';  // Nicht verwendet

// ✅ Entweder nutzen oder löschen
throw new BadRequestError('failed');
```

### Strict Mode
Alle `tsconfig.json` müssen haben:
```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

---

## Testing Conventions

### Test-Platzierung
```
src/
├── user-service.ts
├── user-service.test.ts    ✅ Neben Code
└── __tests__/
    └── integration/
        └── user-flow.test.ts
```

### Mindest-Coverage
- Unit-Tests: 70% Coverage
- Integration-Tests für Hauptfunktionen
- E2E-Tests für kritische Workflows

---

## Package-Struktur

Jedes Package folgt dieser Struktur:

```
packages/<package-name>/
├── package.json           # Dependencies, Scripts
├── tsconfig.json          # Extends tsconfig.base.json
├── src/
│   ├── index.ts          # Main Entry Point
│   └── **/*.test.ts      # Tests neben Code
├── data/ (nur database)   # Daten-Ordner
└── README.md             # Package-Contract
```

---

## Git Conventions

### Commit-Format
```
[package] kurze beschreibung

Längere Beschreibung falls nötig.
```

**Beispiele**:
- `[api] add user authentication`
- `[frontend] implement login form`
- `[database] migrate to PostgreSQL`

---

## Enforcement

Diese Regeln werden durch Hooks automatisch geprüft:

- **PreToolUse Hook**: Warnt bei CommonJS-Patterns, process.cwd() Nutzung
- **PostToolUse Hook**: Prüft TypeScript-Conventions

Konfiguration: `.claude/rules/enforcement-rules.json`
