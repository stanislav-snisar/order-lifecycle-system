# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 🎯 Repository Purpose

AI-first monorepo template for full-stack development with a "Hot-Swap Package System" where each package is replaceable via README contracts. Uses pnpm workspaces with 5 packages: openapi (API spec), database (JSON/swappable), api (backend), frontend (React), and routes-portal (Next.js admin).

---

## 🚀 Essential Commands

### Setup & Development
```bash
# Initial setup
pnpm install
cp .env.example .env.local

# Run all services in parallel
pnpm dev                                  # All services (API:3001, Frontend:3000, Portal:3002)

# Run individual packages
pnpm --filter @app/api dev               # Backend only (port 3001)
pnpm --filter @app/frontend dev          # Frontend only (port 3000)
pnpm --filter @app/routes-portal dev     # Portal only (port 3002)
```

### Build & Validation
```bash
pnpm -r build              # Build all packages (MUST pass before marking feature complete)
pnpm test                  # Run tests across all packages
pnpm typecheck             # TypeScript validation
pnpm validate              # Database test + build + typecheck
```

**CRITICAL**: `pnpm -r build` MUST succeed before completing any feature. Dev mode (tsx/ts-node) ignores TypeScript errors that will fail production builds.

---

## 🏗️ Architecture Overview

### Monorepo Structure
```
packages/
├── openapi/          → API specification (OpenAPI 3.0) - Single source of truth
├── database/         → Data layer (JSON-DB default, swappable to PostgreSQL/DynamoDB)
├── api/              → Backend (Node.js/TypeScript, Express)
├── frontend/         → Web app (React + Vite)
└── routes-portal/    → Admin dashboard (Next.js)
```

### Dependency Flow
```
      ┌──────────────┐
      │   openapi    │  ← Single Source of Truth (API spec + Types)
      └──────┬───────┘
             │
             ├─────────────┬─────────────┬──────────────┐
             │             │             │              │
             ▼             ▼             ▼              ▼
        ┌────────┐   ┌──────────┐  ┌──────────┐  ┌──────────┐
        │database│   │   api    │  │ frontend │  │  portal  │
        └────┬───┘   └────┬─────┘  └──────────┘  └──────────┘
             │             │             │              │
             └─────────────┴─────────────┴──────────────┘
                           (Runtime)

✅  Flache Struktur - jedes Package eigenständig austauschbar!
```

### 🔥 Hot-Swap Package System

**Kernprinzip**: Jedes Package ist **austauschbar durch README-Contracts**!

**Wie es funktioniert:**
1. Jedes Package hat eine `README.md` = Contract/Specification
2. README definiert: APIs, Interfaces, Tech-Stack, Dependencies
3. Package austauschen = Ordner löschen → Neuer Ordner mit neuer README → AI generiert

**Package austauschen in 3 Schritten:**
```bash
# 1. Backup (optional) & Entfernen
mv packages/<name> packages/<name>-backup

# 2. Neuer Ordner mit neuer README
mkdir packages/<name>
# README.md mit neuen Specs erstellen

# 3. AI-Prompt
"Lies packages/<name>/README.md und erstelle Implementation nach Contract"
```

**Beispiele:**
- **Backend**: Express → Fastify (gleiche Endpoints)
- **Frontend**: React → Svelte (gleiche API-Calls)
- **Database**: JSON-DB → PostgreSQL (gleiche `@app/database` API)

**Vorteil**: Kein Framework-Lock-in! API-Contract bleibt identisch, andere Packages brauchen keine Änderungen.

### Database-Migration (Package-Austausch)

JSON-DB ist Default für Zero-Config-Prototyping. Für Production:

```bash
# JSON → PostgreSQL
mv packages/database packages/database-json-backup
# Neue README mit PostgreSQL/Prisma Specs erstellen
# AI: "Erstelle database/ Package mit Prisma + PostgreSQL, gleiche @app/database API"
```

**Wichtig**: Die `@app/database` API bleibt identisch → API-Package braucht keine Änderung!

**Architektur-Entscheidungen dokumentieren**: Siehe [ADR-Template.md](ADR-Template.md)

---

## 🔧 Critical Development Rules

### ES Module Patterns (ALL packages use `"type": "module"`)

**❌ NEVER use CommonJS patterns:**
```typescript
if (require.main === module) { ... }  // BREAKS - not supported in ES modules
```

**✅ Correct patterns:**
```typescript
// Option 1: Direct start (recommended for backend)
app.listen(PORT, () => console.log(`Server on ${PORT}`));

// Option 2: Conditional with import.meta
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}
```

### File System Operations

**❌ Never assume directories exist:**
```typescript
const db = new JSONFile('data/db.json');  // WILL CRASH if data/ missing
```

**✅ Always create parent directories:**
```typescript
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

await mkdir(dirname(dbPath), { recursive: true });  // Safe, idempotent
const db = new JSONFile(dbPath);
```

### Database Path Configuration

**❌ Never use `process.cwd()` for database paths:**
```typescript
const dbPath = './data/db.json';  // Creates files relative to API server location
```

**✅ Use `__dirname`-relative paths:**
```typescript
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../data/db.json');  // packages/database/data/db.json
```

**Why**: Keeps CODE + DATA together for hot-swap functionality.

### Port Configuration (FIXED - DO NOT CHANGE)

| Package | Port | Config Location |
|---------|------|----------------|
| Frontend | 3000 | `vite.config.ts` → `server.port: 3000` |
| API | 3001 | `process.env.API_PORT \|\| 3001` |
| Portal | 3002 | `package.json` → `"dev": "next dev -p 3002"` |

**Never use framework defaults** (Vite default 5173, Next default 3000).

### TypeScript Error Patterns

**TS6133 (Unused variables):**
```typescript
// Fix: Use it, prefix with _, or remove
throw new BadRequestError('failed');           // Use it
import { X as _X } from './x.js';             // Prefix
// (or remove the import entirely)
```

**TS2742 (Type inference):**
```typescript
// Fix: Add explicit type annotation
import type { Router } from 'express';
export const router: Router = Router();
```

---

## 📋 Workflow System (Two Modes)

### Mode Detection (Automatic via Hooks)

**Setup Mode** (Session-basierter Wizard):
- **Trigger**: `/setup` command OR no ROADMAP.md exists OR `Setup Phase X – in-progress`
- **Konzept**: Setup in **Session-unabhängige Phasen** aufgeteilt (kein Token-Limit)
- **Session 1 - Wizard**: 6 Fragen (Scope, Qualität, i18n, Hosting, Kontext, App) → ADR-0001 + ROADMAP.md
- **Session 2-5 - Implementation**: Je Phase eine Session (API, Backend, Frontend, Validation)
- **Einfache Projekte**: Können zu Feature 0 (1 Session) zusammengefasst werden
- **User entscheidet**: Einfaches Setup vs. Multi-Phase Setup
- **Documentation**: [AGENT-SETUP.md](AGENT-SETUP.md)
- **Validation**: MANDATORY gate to Feature Mode (all checks must pass)

**Feature Mode** (4-step workflow with planning):
- **Trigger**: ROADMAP.md exists with "Feature 0 - closed"
- **Use**: Structured feature development after setup
- **Documentation**: [AGENT-FEATURE.md](AGENT-FEATURE.md)
- **Requires**: Active ROADMAP phase for all code changes
- **Important**: Similar to Setup Mode, AI creates implementation plan and waits for user confirmation before coding

### Feature Workflow (Feature Mode)

1. **Plan**:
   - Create detailed implementation plan for the feature
   - Present to user with questions
   - Iterate until user confirms ("Passt!", "Los geht's!")
   - Update ROADMAP.md with new phase (status: `in-progress`)
2. **Implement**: Work through tasks one by one
3. **Validate**: Run all checks (build, tests, manual testing), get user approval
4. **Complete**: Update ROADMAP.md (status: `closed`) + WORKLOG.md

**Task Status in ROADMAP.md:**
- `[ ]` = pending
- `in-progress` = currently working (only ONE at a time)
- `✅ [YYYY-MM-DD]` = completed
- `❌ [YYYY-MM-DD]` = discarded

### Handover (Projekt-Übergabe)

Nach Abschluss der App-Entwicklung kann das Projekt für die Übergabe an Endkunden bereinigt werden:

```bash
pnpm handover          # Interaktiv mit Bestätigung
pnpm handover --force  # Ohne Bestätigung
```

**Was wird entfernt:**
- Template-Dokumentation (CLAUDE.md, AGENT*.md, etc.)
- .claude/ Verzeichnis (Hooks, Commands, Rules)
- Template-Scripts und -Konfiguration

**Was bleibt:**
- packages/ (der App-Code)
- ADR-Template.md, ROADMAP.md, WORKLOG.md
- Projekt-Konfiguration (package.json, tsconfig, etc.)

**Documentation**: [.claude/commands/handover.md](.claude/commands/handover.md)

---

## ✅ Pre-Delivery Validation Checklist

**ALL must pass before marking a feature complete:**

### Chrome MCP UI-Validation (Empfohlen)

Falls Chrome Browser offen ist, nutze automatisierte UI-Tests:
1. Claude Code erkennt `.mcp.json` im Projekt automatisch
2. Beim ersten Öffnen: "Yes" klicken wenn MCP-Aktivierung gefragt wird
3. Dann stehen `navigate_page`, `take_snapshot`, `click`, `fill`, etc. zur Verfügung
4. Teste UI automatisch BEVOR du den User fragst

**Konfiguration:** `.mcp.json` im Template enthalten (`chrome-devtools-mcp@latest`)

Siehe: [VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md) für detaillierte Chrome MCP Schritte

### Build & Compilation
```bash
pnpm install              # Must succeed
pnpm -r build            # Must succeed (catches errors dev mode ignores)
pnpm -r typecheck        # Must succeed (if implemented)
```

### Database
```bash
pnpm --filter @app/database build
pnpm --filter @app/database test:init
# Expected: ✅ All database operations work!
```

### Server Start
```bash
pnpm --filter @app/api dev
# Expected: "Server läuft auf Port 3001" with NO errors
curl http://localhost:3001/api/v1/health
# Expected: 200 OK response
```

### Frontend
```bash
pnpm --filter @app/frontend dev
# Expected: Vite starts on localhost:3000 with NO red errors
# Browser test: Page loads, no console errors, UI renders
```

### Functional Testing
- Test main feature manually (e.g., create/read/update/delete flow)
- Verify data persistence: `cat packages/database/data/db.json`
- UI updates reflect immediately

### Documentation
- ROADMAP.md: All tasks marked ✅
- WORKLOG.md: Feature documented
- No `TODO` comments or `console.log()` statements

**If ANY check fails, feature is NOT complete.**

---

## 🤖 Hook System (Automatic Enforcement)

Hooks prüfen Regeln automatisch:
- **UserPromptSubmit**: Erkennt Modus, injiziert Kontext
- **PreToolUse**: Blockiert Regel-Verstöße (z.B. Feature abschließen ohne User-Approval)

**Wichtig**: AI kann Features/Setup NICHT ohne explizite User-Bestätigung abschließen!

**Details & Konfiguration:** Siehe [PROJECT-RULES.md](PROJECT-RULES.md#-automatische-enforcement-hooks)

---

## 📚 Key Documentation Files

### Read at Session Start
1. **[ROADMAP.md](ROADMAP.md)** - Current features and their status (if exists)
2. **[WORKLOG.md](WORKLOG.md)** - Implementation history (max. 10 recent entries)
3. **[ADR-Template.md](ADR-Template.md)** - Architecture decisions + current tech stack (fill during setup)
4. **[WORKLOG-ARCHIVED.md](WORKLOG-ARCHIVED.md)** - Archived worklog entries (only read when asked about older changes)
5. **[PROJECT-RULES.md](PROJECT-RULES.md)** - Index of all rules and workflows

### Reference During Development
- **[.claude/rules/CORE-WORKFLOW.md](.claude/rules/CORE-WORKFLOW.md)** - Feature workflow details
- **[.claude/rules/CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md)** - Coding patterns
- **[.claude/rules/VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md)** - Pre-delivery checks
- **[WORKFLOW-MODES.md](WORKFLOW-MODES.md)** - Setup vs Feature mode differences

### AI-Specific Guidance
**Setup Mode:**
- Read **[AGENT-SETUP.md](AGENT-SETUP.md)** completely - contains all checklists, MVP definition, pitfalls, and validation rules
- Phase-Übergangs-Checkliste before each phase switch
- MVP-Scope definition before creating implementation plan
- Häufige Fehler section for troubleshooting

**Feature Mode:**
- Read **[AGENT-FEATURE.md](AGENT-FEATURE.md)** for feature workflow
- Follow same validation principles as Setup Mode

### Package Specifications
Each `packages/*/README.md` contains:
- Provided APIs (what it exports)
- Consumed APIs (what it imports)
- Environment variables
- Implementation guidelines

---

## 🔍 Common Pitfalls & Solutions

**Siehe [COMMON-PITFALLS.md](COMMON-PITFALLS.md)** für alle häufigen Fehler und deren Lösungen:
- Database ENOENT (Ordner fehlt)
- Build fails in Production
- TypeScript TS6133/TS2742
- process.cwd() vs __dirname
- ES Module require-Fehler

---

## 🎯 Development Best Practices

### Contract-First Development
1. Define API in `packages/openapi/openapi.yaml` first
2. Implement backend handlers in `packages/api/`
3. Integrate in frontend/portal

### Layered Architecture (API Package)
```
Handler (HTTP layer) → Service (business logic) → Repository (data access) → Database
```
**Never** put business logic in handlers.

### Naming Conventions
- Files: kebab-case (`user-service.ts`)
- Classes: PascalCase (`UserService`)
- Functions: camelCase (`getUserById`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`)

### Testing
- Unit tests beside code (`*.test.ts`)
- Integration tests in `__tests__/integration/`
- Minimum 70% coverage target

---

## 🔒 Security & Quality

- TypeScript strict mode enabled (`tsconfig.base.json`)
- No hardcoded secrets (use environment variables)
- No `eval()` or `Function()` constructors
- Structured logging (avoid `console.log()` in production code)

---

## 📝 Additional Notes

- **pnpm version**: Requires pnpm 9+
- **Node version**: Requires Node.js 20+
- **Database default**: JSON-based (lowdb) for zero-config prototyping
- **Git commits**: Format `[package] short description`

For detailed architecture decisions, see [ADR-Template.md](ADR-Template.md).
For troubleshooting, see [COMMON-PITFALLS.md](COMMON-PITFALLS.md).
