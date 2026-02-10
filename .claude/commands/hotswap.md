# Hot-Swap Package Command

**Usage**: `/hotswap <package-name>`

**Examples**:
- `/hotswap database` - Swap database implementation (JSON → PostgreSQL, PostgreSQL → DynamoDB, etc.)
- `/hotswap frontend` - Swap frontend framework (React → Svelte, React → Vue, etc.)
- `/hotswap api` - Swap backend framework (Express → Fastify, Express → Hono, etc.)

---

## 🎯 Your Mission

You are performing a **Hot-Swap** of the **`{{package-name}}`** package.

**Hot-Swap means**: Replace the package implementation while maintaining 100% API contract compatibility.

---

## 📋 Step 1: Verify Current State (MANDATORY)

Before starting implementation, verify these facts:

### 1.1 Check Backup Location

The **old implementation** should already be backed up. Common patterns:
- `packages/{{package-name}}-backup/`
- `packages/{{package-name}}-json-backup/` (for database JSON → PostgreSQL)
- `packages/{{package-name}}-[technology]-backup/`

**Action**: Check which backup directory exists and confirm location.

```bash
ls -la packages/ | grep {{package-name}}
```

**Expected**: You should see BOTH:
- `packages/{{package-name}}/` (new, empty or with README only)
- `packages/{{package-name}}-*-backup/` (old implementation)

**If backup is missing**: STOP and ask user to create backup first!

### 1.2 Check New README Exists

The **new implementation specs** should already be in:
- `packages/{{package-name}}/README.md` (preferred)
- OR `packages/{{package-name}}/README2.md` (alternative)

**Action**: Read the new README to understand what you need to build.

**Expected**: README contains:
- Technology stack (e.g., "PostgreSQL + Prisma" instead of "JSON + lowdb")
- Same API contract as old implementation
- Implementation guidelines
- Dependencies
- Environment variables

**If README is missing or incomplete**: STOP and ask user to provide implementation specs!

### 1.3 Compare Old vs New Contracts

**Action**:
1. Read old README from backup: `packages/{{package-name}}-*-backup/README.md`
2. Read new README from new package: `packages/{{package-name}}/README.md`
3. Compare the **"Bereitgestellte APIs"** (Provided APIs) sections

**CRITICAL**: The API contract MUST be identical! Only the implementation technology changes.

**Example (Database Package)**:
- **Same**: `Database` class methods (getUserById, createUser, etc.)
- **Same**: TypeScript interfaces (User, CreateUserDto, etc.)
- **Same**: Exported types and functions
- **Different**: Technology (lowdb → Prisma, JSONFile → PrismaClient)
- **Different**: Dependencies (lowdb → @prisma/client)
- **Different**: Infrastructure (none → docker-compose.yml)

---

## 📚 Step 2: Read Context Documents (MANDATORY)

Read these files to understand the full context:

### 2.1 Architecture Context
- ✅ **CLAUDE.md** - Hot-Swap concept, common pitfalls, dependency graph
- ✅ **CLAUDE.md** - Code conventions, ES Modules, file system operations

### 2.2 Package Context
- ✅ **packages/{{package-name}}/README.md** - NEW implementation specs (what you need to build)
- ✅ **packages/{{package-name}}-*-backup/README.md** - OLD implementation specs (for contract comparison)

### 2.3 Consuming Packages
Identify which other packages depend on this one:

**Dependency Graph**:
```
openapi (shared types)
   ↓
   ├→ database (if swapping this, api depends on it)
   ├→ api (if swapping this, frontend & portal depend on it)
   ├→ frontend (if swapping this, nothing depends on it)
   └→ portal (if swapping this, nothing depends on it)
```

**Action**: Based on which package you're swapping, read the README of consuming packages to understand how they use this package.

---

## 🛠️ Step 3: Implementation (Follow README Specs)

Now implement the new package based on `packages/{{package-name}}/README.md`:

### 3.1 Create Package Structure

Based on README specs, create:
- `package.json` - With new dependencies (e.g., @prisma/client instead of lowdb)
- `tsconfig.json` - Extends `../../tsconfig.base.json`
- `src/` directory - With implementation files
- Additional directories as needed (e.g., `prisma/` for Prisma schema)

### 3.2 Implement Core Functionality

**Key Requirements**:
1. ✅ **API Contract**: Export exactly the same classes, functions, types as old implementation
2. ✅ **Method Signatures**: Keep method names, parameters, return types identical
3. ✅ **Error Handling**: Same error types and behaviors
4. ✅ **Async Patterns**: Maintain same async/await patterns

**Example (Database Swap)**:
```typescript
// Old (JSON):
export class Database {
  async getUserById(id: string): Promise<User | null> { /* lowdb */ }
}

// New (PostgreSQL):
export class Database {
  async getUserById(id: string): Promise<User | null> { /* Prisma */ }
}
// ↑ Signature IDENTICAL, only implementation changes!
```

### 3.3 Follow Template Conventions

**CRITICAL - These rules MUST be followed**:

#### ES Module Patterns
- ✅ All packages use `"type": "module"` in package.json
- ❌ **NEVER** use `if (require.main === module)` - NOT supported in ES modules
- ✅ Use direct server start: `app.listen(PORT)`

#### File System Operations
- ✅ **ALWAYS** create parent directories: `await mkdir(dirname(path), { recursive: true })`
- ❌ **NEVER** assume directories exist
- ✅ Database: Auto-create data directory in `init()` method

#### Path Configuration
- ✅ Use `__dirname`-relative paths (not `process.cwd()`)
- ✅ Pattern: `join(__dirname, '../data/db.json')`
- ✅ Keeps CODE + DATA together for true hot-swap

#### Port Configuration (if API package)
- Frontend: Port 3000 (fixed)
- API: Port 3001 (fixed)
- Portal: Port 3002 (fixed)

### 3.4 Infrastructure Files

If new implementation requires infrastructure (e.g., PostgreSQL needs Docker):

**Create in repository root** (not in package):
- `docker-compose.yml` - Database services, message queues, etc.
- `.env.example` - Updated with new environment variables

**Example**:
```yaml
# docker-compose.yml (ROOT LEVEL)
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
```

---

## ✅ Step 4: Validation (MANDATORY CHECKPOINT)

Run ALL these checks before declaring success:

### 4.1 Package Build
```bash
pnpm --filter @app/{{package-name}} build
```
**Expected**: ✅ Build succeeds with no TypeScript errors

### 4.2 Package Tests (if implemented)
```bash
pnpm --filter @app/{{package-name}} test
```
**Expected**: ✅ All tests pass

### 4.3 Full Monorepo Build
```bash
pnpm -r build
```
**Expected**: ✅ ALL packages build successfully (ensures no downstream breakage)

**Why critical**: Confirms API contract compatibility - if consuming packages still build, the contract is maintained!

### 4.4 Install Dependencies
```bash
pnpm install
```
**Expected**: ✅ Dependencies resolve correctly

### 4.5 Start Services
```bash
# Start infrastructure (if needed)
docker-compose up -d

# Start API
pnpm --filter @app/api dev
# Expected: Server starts on port 3001 with NO errors

# Start Frontend
pnpm --filter @app/frontend dev
# Expected: Vite starts on port 3000 with NO errors
```

### 4.6 Functional Testing

**Manual testing required**:
1. Test main CRUD operations (create, read, update, delete)
2. Verify data persistence (check database contents)
3. Test API endpoints via curl or browser
4. Verify frontend updates reflect immediately
5. Check for console errors in browser/terminal

**Example (Database Swap)**:
```bash
# Test API health
curl http://localhost:3001/api/v1/health

# Test entity creation
curl -X POST http://localhost:3001/api/v1/[entity] -H "Content-Type: application/json" -d '{"field": "value"}'

# Verify data storage
# PostgreSQL: docker exec -it postgres psql -U user -d dbname -c "SELECT * FROM [table];"
# JSON: cat packages/database/data/db.json
```

### 4.7 Troubleshooting Runtime Issues

If build succeeds but runtime fails, check these common issues:

**Wrong symlinks**:
```bash
ls -la packages/[consumer]/node_modules/@app/{{package-name}}
# Should point to: ../../../{{package-name}} (NOT ../../../{{package-name}}-backup)
# Fix: rm pnpm-lock.yaml && pnpm install
```

**Missing env vars**:
```bash
# Find all env files that need updating
find . -name ".env*" -not -path "*/node_modules/*"
# Update ALL found files with new environment variables
```

**Port conflicts**:
```bash
# Check what's using the port
lsof -i :[PORT]
# Stop conflicting service or change port in new package
```

---

## 📝 Step 5: Documentation (MANDATORY)

Update project documentation to reflect the hot-swap:

### 5.1 WORKLOG.md

Add entry documenting the hot-swap:

```markdown
## [YYYY-MM-DD] Hot-Swap: {{package-name}} Package

**Changed**: Swapped {{package-name}} implementation from [OLD_TECH] to [NEW_TECH]

**Motivation**: [Why the swap? Performance, production-readiness, features, etc.]

**Changes**:
- Backed up old implementation to `packages/{{package-name}}-[old]-backup/`
- Implemented new package with [NEW_TECH] (e.g., Prisma + PostgreSQL)
- Maintained 100% API contract compatibility
- Added infrastructure: [docker-compose.yml, etc.]

**Dependencies Changed**:
- Removed: [old dependencies]
- Added: [new dependencies]

**Validation**:
- ✅ `pnpm -r build` succeeds
- ✅ All services start without errors
- ✅ Functional tests pass
- ✅ Consuming packages (api/frontend/portal) work unchanged

**Migration Notes**: [Any special migration steps for other developers]
```

### 5.2 ADR (if architectural decision)

**When to create ADR**:
- If this swap affects production deployment (JSON → PostgreSQL)
- If this changes infrastructure requirements (Docker, cloud services)
- If this impacts performance characteristics
- If this changes data storage patterns

**Create**: `docs/adr/YYYY-MM-DD-hotswap-{{package-name}}-[old]-to-[new].md`

Use [ADR-Template.md](../../ADR-Template.md) as basis.

### 5.3 ROADMAP.md (if this was planned)

If hot-swap was a planned task in ROADMAP.md, update task status:
- Change task from `in-progress` to `✅ [YYYY-MM-DD]`

---

## 🎯 Success Criteria

The hot-swap is complete when:

- ✅ Old implementation backed up in `packages/{{package-name}}-*-backup/`
- ✅ New implementation follows README specs exactly
- ✅ API contract 100% identical (same classes, methods, types)
- ✅ `pnpm install` succeeds
- ✅ `pnpm -r build` succeeds (all packages)
- ✅ All services start without errors
- ✅ Functional tests pass
- ✅ Consuming packages work unchanged (NO code changes needed)
- ✅ WORKLOG.md updated with hot-swap entry
- ✅ ADR created (if architectural decision)
- ✅ User confirms satisfaction

---

## 🚨 Common Pitfalls (AVOID!)

### 1. Breaking API Contract
❌ **Bad**: Renaming methods, changing parameter order, different return types
✅ **Good**: Identical method signatures, only internal implementation changes

### 2. Forgetting Validation
❌ **Bad**: "Implementation done!" without running `pnpm -r build`
✅ **Good**: Run ALL validation steps before declaring complete

### 3. Missing Infrastructure Files
❌ **Bad**: PostgreSQL package without docker-compose.yml
✅ **Good**: All required infrastructure files in place and documented

### 4. Ignoring Consuming Packages
❌ **Bad**: "Package builds, done!"
✅ **Good**: Verify API, frontend, portal still work without changes

### 5. No Documentation
❌ **Bad**: Hot-swap complete, no WORKLOG entry
✅ **Good**: WORKLOG.md + ADR (if needed) updated

### 6. Port Conflicts
❌ **Bad**: Starting service without checking port availability
✅ **Good**: Check first: `lsof -i :[PORT]`, stop conflicting services

**Common conflicts**: Local DB vs Docker DB, old dev server still running, system services

### 7. Stale Workspace Symlinks
❌ **Bad**: Assuming `pnpm install` updates symlinks after renaming packages
✅ **Good**: Force refresh: `rm pnpm-lock.yaml && pnpm install`

**Check symlinks**: `ls -la packages/[consumer]/node_modules/@app/{{package-name}}`

### 8. Package Name Conflicts
❌ **Bad**: Backup has same `"name"` field as new package
✅ **Good**: Rename backup: `"name": "@app/{{package-name}}-backup"`

**Causes**: "multiple workspaces with the same name" errors

---

## 🔄 Rollback Plan

If hot-swap fails or has issues:

```bash
# Remove failed new implementation
rm -rf packages/{{package-name}}

# Restore old implementation
mv packages/{{package-name}}-*-backup packages/{{package-name}}

# Reinstall dependencies
pnpm install

# Verify everything works again
pnpm -r build
pnpm dev
```

**Document rollback** in WORKLOG.md if it happens!

---

## 📊 Impact Analysis Summary

Before you start, confirm:

**Package being swapped**: `{{package-name}}`

**Technology change**: [OLD_TECH] → [NEW_TECH]

**Consuming packages** (these must continue working unchanged):
- [ ] `packages/api/` (if database/openapi swapped)
- [ ] `packages/frontend/` (if api/openapi swapped)
- [ ] `packages/routes-portal/` (if api/openapi swapped)

**Infrastructure changes**:
- [ ] docker-compose.yml required? (Yes/No)
- [ ] New environment variables? (List them)
- [ ] External services needed? (PostgreSQL, Redis, etc.)

**Backup confirmed**:
- [ ] Old implementation location: `packages/{{package-name}}-___-backup/`

**New specs confirmed**:
- [ ] New README location: `packages/{{package-name}}/README.md`

**Pre-flight checks**:
- [ ] Port available? `lsof -i :[PORT]` (if package uses a port)
- [ ] Backup renamed? Check `package.json` name field doesn't conflict
- [ ] All env files found? `find . -name ".env*" -not -path "*/node_modules/*"`

---

## 🎯 Final Checklist

Before declaring hot-swap complete, verify ALL items:

- [ ] Read old README from backup
- [ ] Read new README from new package
- [ ] Verified API contract is identical
- [ ] Read CLAUDE.md and CLAUDE.md
- [ ] Implemented all classes/functions from README
- [ ] Followed ES Module patterns (no require.main)
- [ ] Used mkdir recursive for directory creation
- [ ] Used __dirname-relative paths (not process.cwd)
- [ ] Created infrastructure files (docker-compose.yml, etc.)
- [ ] Updated .env.example with new variables
- [ ] `pnpm install` succeeds
- [ ] `pnpm --filter @app/{{package-name}} build` succeeds
- [ ] `pnpm -r build` succeeds (all packages)
- [ ] Services start without errors
- [ ] Functional tests pass
- [ ] Consuming packages work unchanged
- [ ] WORKLOG.md updated
- [ ] ADR created (if architectural decision)
- [ ] User confirms satisfaction

**Only when ALL items are checked: Hot-Swap is complete! 🎉**

---

## 📚 Related Documentation

- [CLAUDE.md](../../CLAUDE.md) - Hot-Swap concept explanation
- [CLAUDE.md](../../CLAUDE.md) - Code conventions and patterns
- [ADR-Template.md](../../ADR-Template.md) - Architecture decision records
- [WORKLOG.md](../../WORKLOG.md) - Project history

---

**Ready to start the hot-swap? Follow the steps above sequentially!**
