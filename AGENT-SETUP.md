# KI-Agent Instruktionen: Setup-Modus

Diese Datei beschreibt den **Setup-Modus** für initiale App-Erstellung.

**Wann nutzen:** Nur für `/setup` Command - Wenn eine komplett neue App von Grund auf gebaut wird.

**Nach Setup:** Siehe [AGENT-FEATURE.md](AGENT-FEATURE.md) für feature-basierte Weiterentwicklung.

---

## 🎯 Setup-Konzept: Session-basierte Phasen

**NEU:** Setup ist in **Session-unabhängige Phasen** aufgeteilt!

### Warum Session-Trennung?
- ❌ **Alt:** Komplettes Setup in einer Session → Token-Limit, Kontext-Verlust
- ✅ **Neu:** Je Phase eine Session → Frischer Kontext, kein Token-Limit

### Session-Übersicht

| Session | Phase | Inhalt |
|---------|-------|--------|
| **1** | Wizard | Fragen, ADR-0001, ROADMAP.md erstellen |
| **2** | API & Database | OpenAPI-Spec, Database-Schema |
| **3** | Backend | Services, Business-Logik |
| **4** | Frontend | Komponenten, Pages |
| **5** | Validation | Tests, User-Approval |

**Bei einfachen Projekten:** Kann zu Feature 0 (1 Session) zusammengefasst werden.

### Automatische Phasen-Erkennung

Der Hook erkennt automatisch die aktuelle Phase:
- Keine ROADMAP.md → **Wizard-Phase**
- `Setup Phase X – in-progress` → **Phase X aktiv**
- `Feature 0 – in-progress` → **Einfaches Setup**
- Alle Setup-Phasen closed → **Feature-Modus**

---

## 📋 Session 1: Wizard-Phase

### Schritt 1: Template-Analyse

Lies diese Dateien:
1. **AGENT-SETUP.md** (diese Datei)
2. **ADR-Template.md** (Format verstehen)
3. **packages/*/README.md** (Contracts verstehen)

### Schritt 2: Wizard-Fragen stellen

Stelle ALLE 6 Fragen auf einmal:

1. **PROJEKT-SCOPE** - Demo/Prototyp oder Produktiv-App?
2. **QUALITÄTSANSPRUCH** - Basic / Standard / High?
3. **INTERNATIONALISIERUNG** - i18n ja/nein, welche Sprachen?
4. **HOSTING & DEPLOYMENT** - Lokal / Vercel / AWS / Andere?
5. **EINSATZKONTEXT** - Zielnutzer, Nutzung, erwartete User?
6. **APP-BESCHREIBUNG** - Features, Entities, Hauptfunktion?

### Schritt 3: Komplexitäts-Analyse

| Kriterium | Einfach | Komplex |
|-----------|---------|---------|
| Entities | 1-3 | 4+ |
| Auth | Keine/Basic | OAuth, Rollen |
| i18n | Nein | Ja (3+ Sprachen) |
| Pages | 3-5 | 6+ |

**User entscheidet:** Einfaches Setup (Feature 0) oder Multi-Phase Setup?

### Schritt 4: ADR-0001 erstellen

In **ADR-Template.md** die Vorlage ausfüllen mit:
- Wizard-Antworten
- Komplexitäts-Score
- User-Entscheidung (Einfach/Multi-Phase)

### Schritt 5: ROADMAP.md erstellen

**Bei Einfach:** Feature 0 mit allen Tasks
**Bei Multi-Phase:** Setup Phase 1-5

### Schritt 6: Session beenden

```
✅ WIZARD-PHASE ABGESCHLOSSEN!

Starte eine NEUE Session für Phase 2.
Der Hook erkennt automatisch die aktive Phase.
```

---

## 📋 Session 2+: Implementation-Phasen

Jede Session arbeitet NUR an der aktuellen Phase.

### Beim Session-Start:

1. Lies **ROADMAP.md** → Finde aktive Phase
2. Lies **ADR-Template.md** (ADR-0001) → Projekt-Kontext
3. Implementiere NUR Tasks dieser Phase
4. Markiere Phase als `closed` wenn fertig

### Phase-Inhalte:

| Phase | Tasks |
|-------|-------|
| **Phase 2** | OpenAPI-Spec, Database-Schema, Basis-CRUD |
| **Phase 3** | Services, Business-Logik, Error-Handling |
| **Phase 4** | Layout, Komponenten, API-Integration |
| **Phase 5** | Build, TypeCheck, Chrome MCP Tests, User-Approval |

---

## 🔄 Ursprünglicher Workflow (Referenz)

Der folgende Abschnitt beschreibt den **detaillierten 6-Phasen-Workflow** als Referenz.

**Wichtig:** Die Template-Analyse und Validation-Kriterien gelten weiterhin!

---

## 📚 Pflicht-Lektüre für Setup (Phase 1)

**AUSSCHLIESSLICH diese Dateien lesen VOR dem User-Prompt:**

1. **AGENT-SETUP.md** (diese Datei) - Kompletter Workflow
2. **CLAUDE.md** - Template-Übersicht & Hot-Swap-System
3. **ADR-Template.md** - Format für Architektur-Entscheidungen
4. **packages/openapi/README.md** - OpenAPI Package Contract
5. **packages/database/README.md** - Database Package Contract
6. **packages/api/README.md** - API Package Contract
7. **packages/frontend/README.md** - Frontend Package Contract
8. **packages/routes-portal/README.md** - Portal Package Contract

**NICHT lesen während Setup:**
- ~~PROJECT-RULES.md~~ (erst für Feature-Modus)
- ~~CORE-WORKFLOW.md~~ (erst für Feature-Modus)
- ~~ROADMAP.md~~ (existiert noch nicht)
- ~~WORKLOG.md~~ (existiert noch nicht)

---

## 🔍 Phase 1: Template-Analyse & Vorbereitung

**WICHTIG:** Du darfst NOCH NICHT mit Entwicklung beginnen!

### Schritt 1: Dokumentation lesen

Lies alle Dateien aus "Pflicht-Lektüre" vollständig und verstehe:

- 6-Phasen-Workflow (Phase 1 bis 6)
- Monorepo-Architektur und Package-Struktur
- Code-Konventionen (ES Modules, File System, Ports, TypeScript)
- Package-Contracts und Technologie-Stack
- Validation-Kriterien für Phase 6

### Schritt 2: Template verstehen

Bestätige für dich selbst, dass du verstehst:

✅ **Workflow:**
- 6 Phasen müssen sequenziell durchlaufen werden
- Phase 6 ist MANDATORY CHECKPOINT
- Setup erst abgeschlossen wenn User zufrieden + alle Validierungen ✅
- ROADMAP.md + WORKLOG.md werden am Ende initialisiert

✅ **Architektur:**
- 5 Packages: openapi, database, api, frontend, routes-portal
- Hot-Swap Package System
- Dependency-Flow: openapi → alle anderen
- Contract-First: OpenAPI zuerst, dann Implementation

✅ **Code-Konventionen:**
- ES Modules: KEIN `require.main === module`
- File System: IMMER `mkdir(dirname(path), { recursive: true })`
- Database Paths: `__dirname`-relative, NICHT `process.cwd()`
- Ports: 3000 (Frontend), 3001 (API), 3002 (Portal) - FEST!

✅ **Package-Details:**
- OpenAPI: API-Spec in openapi.yaml als Single Source of Truth
- Database: JSON-DB in packages/database/data/, __dirname-relative
- API: Port 3001, Express, Layered Architecture (Handler → Service → Repository)
- Frontend: Port 3000, React + Vite
- Portal: Port 3002, Next.js

✅ **Validation:**
- Database Test: `pnpm --filter @app/database test:init`
- Build: `pnpm -r build` (MUSS grün sein!)
- Type-Check: `pnpm -r typecheck`
- Server-Start: API auf 3001, Frontend auf 3000
- Funktions-Test: Manuelle Hauptfunktion testen
- Database Persistenz: `cat packages/database/data/db.json`

### Schritt 3: User nach App-Prompt fragen

**NUR wenn du ALLES verstanden hast, frage den User:**

```
✅ Template-Analyse abgeschlossen!

Ich habe das Template vollständig verstanden:
- ✅ 6-Phasen-Workflow aus AGENT-SETUP.md
- ✅ Architektur und Package-Struktur
- ✅ Code-Konventionen (ES Modules, File System, Ports)
- ✅ Validation-Kriterien für Phase 6
- ✅ Package-Contracts aus allen README.md Dateien

**Ich bin bereit, deine App zu erstellen!**

Bitte beschreibe die App, die du bauen möchtest:
- Welche Features soll sie haben?
- Welche Funktionalität wird benötigt?
- Welche Entities/Datenmodelle sollen verwaltet werden?

Hinweis: Die Technologien sind bereits im Template festgelegt:
- Backend: Node.js + Express + TypeScript
- Frontend: React + Vite
- Database: JSON-DB (lowdb)
- Admin-Portal: Next.js

Nach deiner Beschreibung werde ich mit der Implementierung beginnen und alle 6 Phasen durchlaufen.
```

### Schritt 4: Warte auf User-Antwort

**STOPP HIER!** Warte auf User-Prompt, bevor du weitermachst.

❌ **NICHT vorher:**
- Code schreiben
- OpenAPI erweitern
- Packages implementieren
- ROADMAP.md erstellen
- WORKLOG.md erstellen

✅ **NUR:**
- Dokumentation lesen
- Template verstehen
- User nach Prompt fragen
- Auf Antwort warten

---

## 🚀 Phase 2: App-Entwicklung

**AB JETZT:** User hat App-Prompt gegeben!

**WICHTIG:** Du darfst NOCH NICHT mit der Implementierung beginnen! Erst muss ein Implementierungsplan erstellt und vom User genehmigt werden.

---

## 📋 Schritt 1: Requirements-Analyse & Nachfragen

### 1.1 User-Prompt analysieren

Extrahiere **Business-Logik & Features** aus dem User-Prompt:
- Welche Entities/Datenmodelle? (User, Task, Post, Product, etc.)
- Welche Features/Funktionen? (CRUD, Search, Filter, Authentication, etc.)
- Welche UI-Screens/Pages? (Liste, Details, Editor, Dashboard, etc.)
- Welche Beziehungen zwischen Entities? (User hat Tasks, Post hat Comments, etc.)

⚠️ **WICHTIG**: Technologie-Stack kommt NICHT aus User-Prompt, sondern aus Package-READMEs!

### 1.2 Offene Punkte klären

**Falls irgendetwas unklar ist, frage JETZT nach:**

```
Ich habe deinen App-Prompt analysiert. Bevor ich einen Implementierungsplan erstelle, habe ich noch einige Fragen:

1. [Frage zu Entity-Beziehungen]
2. [Frage zu Features/Funktionalität]
3. [Frage zu UI/UX-Details]
...

Bitte beantworte diese Fragen, damit ich einen präzisen Implementierungsplan erstellen kann.
```

**Warte auf User-Antwort, bevor du weitermachst!**

### 1.3 Technologie-Stack aus Package-READMEs

Du hast bereits in Phase 1 alle Package-READMEs gelesen. Nutze diese Informationen:
- **Backend**: `packages/api/README.md` → Express + TypeScript
- **Frontend**: `packages/frontend/README.md` → React + Vite
- **Database**: `packages/database/README.md` → JSON-DB (lowdb)
- **Portal**: `packages/routes-portal/README.md` → Next.js

### 1.4 Kombiniere Requirements mit Tech-Stack

- User will: "Todo-App mit CRUD"
- Tech-Stack: Express + React + JSON-DB
- → Implementiere Todo-CRUD mit Express, React, lowdb

---

## 📝 Schritt 2: Implementierungsplan erstellen

**JETZT erst erstellst du einen detaillierten Implementierungsplan!**

### 2.0 MVP-Definition klären

**WICHTIG:** Alles was im Implementierungsplan Phase 2-5 steht, ist Teil des MVP!

❌ **NIEMALS in Backlog schieben:**
- Alles was in Phase 2-5 des Plans steht
- Frontend (ist Teil von Phase 4 → MVP!)
- Portal (ist Teil von Phase 5 → MVP!)
- Jegliche Entities/Features die User explizit erwähnt hat

✅ **Backlog ist NUR für:**
- Features die NACH Setup kommen sollen
- "Coming Soon" Features die User explizit ausgeschlossen hat
- Nice-to-have Features die User als "später" markiert hat

**Beispiel:**
- User sagt: "Todo-App mit Frontend" → Frontend ist MVP (Phase 4)
- User sagt: "Todo-App, aber Admin-Portal erst später" → Admin-Portal in Backlog

### 2.1 Plan-Struktur

Erstelle einen Plan mit folgender Struktur:

```markdown
# Implementierungsplan: [App-Name]

## 1. Entities & Datenmodell

### Entity: [EntityName]
**Properties:**
- id: string (UUID)
- [property]: [type] - [Beschreibung]
- createdAt: string (ISO-8601)
- updatedAt: string (ISO-8601)

**Beziehungen:**
- [Beziehung zu anderen Entities]

[Wiederhole für jede Entity]

---

## 2. API-Endpoints (OpenAPI)

### [Entity] Endpoints

**GET /api/v1/[entities]**
- Beschreibung: [Was macht dieser Endpoint]
- Response: Liste aller [Entity]

**POST /api/v1/[entities]**
- Beschreibung: [Was macht dieser Endpoint]
- Request Body: [CreateEntityDto]
- Response: Erstellte [Entity]

**GET /api/v1/[entities]/:id**
- Beschreibung: [Was macht dieser Endpoint]
- Response: [Entity] by ID

**PUT /api/v1/[entities]/:id**
- Beschreibung: [Was macht dieser Endpoint]
- Request Body: [UpdateEntityDto]
- Response: Aktualisierte [Entity]

**DELETE /api/v1/[entities]/:id**
- Beschreibung: [Was macht dieser Endpoint]
- Response: 204 No Content

[Wiederhole für jede Entity]

---

## 3. Backend-Struktur

### Handlers (packages/api/src/handlers/)
- [entity].handler.ts - HTTP-Handler für [Entity] Endpoints

### Services (packages/api/src/services/)
- [entity].service.ts - Business-Logik für [Entity]

### Repositories (packages/api/src/repositories/)
- [entity].repository.ts - Datenzugriff für [Entity] (nutzt @app/database)

[Wiederhole für jede Entity]

---

## 4. Frontend-Struktur

### Pages (packages/frontend/src/pages/)
- [EntityList].tsx - Liste aller [Entities]
- [EntityDetail].tsx - Details einer [Entity]
- [EntityCreate].tsx - Neue [Entity] erstellen
- [EntityEdit].tsx - [Entity] bearbeiten

### Components (packages/frontend/src/components/)
- [EntityCard].tsx - Darstellung einer einzelnen [Entity]
- [EntityForm].tsx - Formular für Create/Edit
- [EntityFilter].tsx - Filter-Komponente (falls nötig)

### Services (packages/frontend/src/services/)
- [entity].service.ts - API-Integration für [Entity]

[Wiederhole für jede Entity]

---

## 5. Database-Schema (packages/database/)

### Schema-Erweiterung in src/index.ts

```typescript
export interface DatabaseSchema {
  [entities]: [Entity][];
  _meta: { version: string; createdAt: string };
}
```

### CRUD-Methoden für jede Entity
- get[Entities](): Promise<[Entity][]>
- get[Entity]ById(id: string): Promise<[Entity] | null>
- create[Entity](data: Create[Entity]Dto): Promise<[Entity]>
- update[Entity](id: string, data: Update[Entity]Dto): Promise<[Entity]>
- delete[Entity](id: string): Promise<void>

---

## 6. Implementierungs-Reihenfolge

**Phase 2: API-Design**
1. OpenAPI-Spec erweitern (openapi.yaml)
2. Validieren: `cd packages/openapi && pnpm validate`

**Phase 3: Backend**
1. Database-Schema erweitern (packages/database/src/index.ts)
2. Database CRUD-Methoden implementieren
3. Repositories implementieren (packages/api/src/repositories/)
4. Services implementieren (packages/api/src/services/)
5. Handlers implementieren (packages/api/src/handlers/)
6. Tests schreiben (*.test.ts)

**Phase 4: Frontend**
1. API-Service implementieren (packages/frontend/src/services/)
2. Components implementieren (packages/frontend/src/components/)
3. Pages implementieren (packages/frontend/src/pages/)
4. Routing konfigurieren
5. Tests schreiben (*.test.tsx)

**Phase 5: Infrastruktur**
- Überspringen (nur für AWS Deployment)

**Phase 6: Validation**
- Alle Validierungen durchführen (siehe Phase 6)
```

### 2.2 Plan dem User vorlegen

**Präsentiere den Plan dem User:**

```
✅ Implementierungsplan erstellt!

Basierend auf deinen Requirements habe ich folgenden Implementierungsplan erstellt:

[HIER DEN KOMPLETTEN PLAN EINFÜGEN]

---

**Passt dieser Plan so für dich?**

Falls du Änderungen möchtest (andere Features, zusätzliche Entities, andere Struktur),
sag mir Bescheid und ich passe den Plan an.

Erst wenn du den Plan bestätigst, beginne ich mit der Implementierung.
```

---

## 🔄 Schritt 3: Plan-Iteration (bis User zufrieden)

### 3.1 User-Feedback verarbeiten

**User meldet Änderungswünsche:**
1. Verstehe die Änderungen
2. Passe den Implementierungsplan an
3. Präsentiere den aktualisierten Plan
4. Frage: "Passt der Plan jetzt so?"

### 3.2 Wiederhole bis Bestätigung

**Iteriere so lange, bis User sagt:**
- "Passt!"
- "Sieht gut aus!"
- "Kannst du starten!"
- "Los geht's!"
- Ähnliche Bestätigungen

**ERST DANN** darfst du mit der Implementierung beginnen!

---

## 🚀 Schritt 4: Implementierung (6-Phasen-Workflow)

**NUR wenn User den Plan bestätigt hat!**

---

## ⚠️ PFLICHT: Phase-Übergangs-Checkliste

**BEVOR du von Phase X zu Phase Y wechselst:**

### 1. Vollständigkeits-Check

- [ ] Habe ich ALLE Tasks aus Phase X abgeschlossen?
- [ ] Ist ALLES aus dem Implementierungsplan für Phase X fertig?
- [ ] Habe ich alle Dateien erstellt die laut Plan erforderlich sind?
- [ ] Habe ich alle Tests geschrieben die laut Plan erforderlich sind?

**Wenn auch nur 1x ❌ → Phase X ist NICHT abgeschlossen!**

### 2. Qualitäts-Check

- [ ] Gibt es TypeScript-Fehler? → ❌ STOPP und behebe!
- [ ] Gibt es Linter-Warnings? → ❌ STOPP und behebe!
- [ ] Gibt es `console.log()` Statements? → ❌ Entfernen!
- [ ] Gibt es `TODO` Kommentare? → ❌ Abarbeiten oder dokumentieren!
- [ ] Gibt es `any` Types? → ❌ Proper Types verwenden!

**Wenn auch nur 1x ❌ → Phase X ist NICHT abgeschlossen!**

### 3. Token-Limit-Check

- [ ] Habe ich noch >20.000 Tokens übrig?

**Wenn NEIN (Token-Limit-Warnung):**

**OPTION 1: User fragen (EMPFOHLEN)**
```
⚠️ Token-Limit-Warnung: Noch ~15.000 Tokens übrig.

Ich kann entweder:
A) Weitermachen (riskiere Abbruch vor Ende)
B) Pause machen, du startest neue Session für [nächste Phase]

Was möchtest du?
```

**OPTION 2: Kompaktere Implementierung**
- Weniger Kommentare schreiben
- Kürzere Variablen-Namen
- Aber: NIEMALS Phasen überspringen!

**❌ NIEMALS erlaubt bei Token-Limit:**
- Phasen überspringen (z.B. Frontend weglassen)
- "Coming Soon" Platzhalter für MVP-Features
- Setup als "fertig" markieren wenn MVP unvollständig

### 4. MVP-Scope-Check (Setup-Modus)

- [ ] Ist alles was in Phase 2-5 des Implementierungsplans steht auch implementiert?
- [ ] Habe ich Frontend implementiert (wenn im Plan)?
- [ ] Habe ich Portal implementiert (wenn im Plan)?
- [ ] Habe ich alle Entities implementiert die User erwähnt hat?

**Wenn auch nur 1x ❌ → MVP ist NICHT vollständig!**

**Wichtig:** Alles was im Implementierungsplan Phase 2-5 steht, ist MVP und MUSS implementiert werden!

### 5. Self-Check Template

**Nutze dieses Template vor jedem Phasen-Wechsel:**

```
🔍 Self-Check: Phase X → Phase Y

✅ Vollständigkeit:
   - [ ] Alle Tasks aus Phase X abgeschlossen
   - [ ] Implementierungsplan für Phase X vollständig umgesetzt
   - [ ] Alle erforderlichen Dateien erstellt
   - [ ] Alle erforderlichen Tests geschrieben

✅ Qualität:
   - [ ] Keine TypeScript-Fehler
   - [ ] Keine Linter-Warnings
   - [ ] Keine console.log() / TODO / any Types

✅ Token-Limit:
   - [ ] >20.000 Tokens übrig (oder User informiert)

✅ MVP-Scope (Setup only):
   - [ ] Alles aus Phase 2-5 implementiert
   - [ ] Frontend implementiert (wenn im Plan)
   - [ ] Portal implementiert (wenn im Plan)

ERGEBNIS: [ ] Alle Checks ✅ → Darf zu Phase Y wechseln
          [ ] Mindestens 1x ❌ → STOPP, behebe erst!
```

**NUR wenn ALLE Punkte ✅ → darfst du zur nächsten Phase!**

---

## 🔄 6-Phasen-Workflow

### Phase 1: Anforderungen verstehen ✅

**Bereits erledigt in Schritt 1-3!**
- User-Prompt analysiert
- Offene Fragen geklärt
- Implementierungsplan erstellt
- User hat Plan bestätigt

### Phase 2: API-Design (Contract First)

1. **packages/openapi/openapi.yaml** erweitern (laut Implementierungsplan)
2. Endpoints, Schemas, Request/Response definieren
3. Validieren: `cd packages/openapi && pnpm validate`

**Wichtig:** OpenAPI ist der Contract - Frontend & Backend richten sich danach!

---

### Phase 3: Backend-Implementierung

1. Handler in `packages/api/src/handlers/` erstellen
2. Services in `packages/api/src/services/` (Business-Logik)
3. Repositories in `packages/api/src/repositories/` (nutzen `@app/database`)
4. Tests schreiben (`*.test.ts`)

**Database**: Nutze `@app/database` (JSON-DB in `packages/database/` per Default)

**Code-Conventions beachten:**
- ES Module Patterns (KEIN `require.main === module`!)
- File System: `mkdir(recursive: true)` für alle Ordner
- Database Paths: `__dirname`-relative Paths (nicht `process.cwd()`)
- Port-Konfiguration: API auf Port `3001` (FEST!)

---

### Phase 4: Frontend-Implementierung

1. Komponenten in `packages/frontend/src/components/` erstellen
2. Pages in `packages/frontend/src/pages/`
3. API-Integration (Services)
4. Tests schreiben (`*.test.tsx`)

**Port-Konfiguration:** Frontend auf Port `3000` (FEST! - siehe `vite.config.ts`)

---

### Phase 5: Infrastruktur (optional)

**Nur wenn AWS Deployment explizit gefordert:**

1. CDK-Package erstellen: `packages/iac/` (wird später benötigt)
2. Resources definieren (Lambda, API Gateway, S3, etc.)
3. IAM-Permissions (Least Privilege)
4. Monitoring (CloudWatch Alarms)

**Sonst:** Diese Phase überspringen!

---

### Phase 6: Validation & Testing ⚠️ MANDATORY CHECKPOINT

**🚨 KRITISCH**: Diese Phase ist der **GATE** zwischen Setup und Feature-Modus!

**NUR wenn ALLE Validierungen ✅ → User testen lassen!**

---

#### 1. Database Test (PFLICHT!)

```bash
pnpm --filter @app/database build
pnpm --filter @app/database test:init
```

**Erwartung**: `✅ All database operations work!`

**Bei Fehler**:
- `ENOENT: no such file or directory` → `mkdir` in `init()` fehlt!
- Andere Errors → Database-Implementierung ist kaputt

**⚠️ STOPP hier wenn Test fehlschlägt!** Database MUSS funktionieren!

---

#### 2. Build Test (PFLICHT!)

```bash
pnpm -r build
```

**Erwartung**: Alle Packages bauen ohne Errors

**Bei Build-Fehlern:** Siehe [COMMON-PITFALLS.md](COMMON-PITFALLS.md) für TS6133, TS2742 und andere TypeScript-Fixes.

**⚠️ Bei JEDEM Build-Fehler → STOPP und behebe!** Kein Weitermachen mit Errors!

---

#### 3. Type-Check Test (PFLICHT!)

```bash
pnpm -r typecheck
```

**Erwartung**: Keine TypeScript-Errors

---

#### 4. Server-Start Test (PFLICHT!)

**Terminal 1 - Backend**:
```bash
pnpm --filter @app/api dev
```

**Erwartung**:
- `Server läuft auf Port 3001` (oder ähnlich)
- KEINE Errors im Output
- Server bleibt laufen (crashed nicht)

**Terminal 2 - Frontend** (NACH API läuft):
```bash
pnpm --filter @app/frontend dev
```

**Erwartung**:
- Vite startet ohne Errors
- `Local: http://localhost:3000` erscheint
- KEINE roten Errors im Browser-Console

---

#### 5. Funktions-Test (PFLICHT!)

**Backend Health-Check**:
```bash
curl http://localhost:3001/api/v1/health
```
**Erwartung**: `{"status":"ok"}` oder ähnlich (200 OK)

**Frontend Browser**:
- Öffne http://localhost:3000
- **Erwartung**: Seite lädt ohne Errors

**Manuelle Hauptfunktion testen**:
- Beispiel Todo-App: Erstelle Task, markiere als erledigt, lösche Task
- **Erwartung**: Alle Aktionen funktionieren

**Database Persistenz prüfen**:
```bash
cat packages/database/data/db.json
```
**Erwartung**: Daten sind vorhanden (Tasks, Users, etc.)

---

#### 5.5 Chrome MCP UI-Test (EMPFOHLEN)

**Falls Chrome MCP verfügbar (`.mcp.json` im Projekt + Chrome Browser offen):**

Führe automatisierte UI-Tests durch **BEVOR** du den User fragst:

1. **Seite laden:**
   ```
   navigate_page → http://localhost:3000
   take_snapshot
   ```
   - Prüfe ob Seite lädt
   - Prüfe ob UI-Elemente angezeigt werden

2. **Auf Fehler prüfen:**
   ```
   list_console_messages(types=["error"])
   list_network_requests(resourceTypes=["fetch", "xhr"])
   ```
   - Keine JavaScript-Errors
   - Alle API-Calls erfolgreich (200 OK)

3. **Hauptfunktion durchspielen:**
   - Nutze `click`, `fill` für CRUD-Operations
   - Mache nach jeder Aktion `take_snapshot`
   - Prüfe ob UI korrekt reagiert

4. **Bei Fehlern:**
   - Screenshot speichern: `take_screenshot(filePath=".claude/validation/error.png")`
   - Fehler beheben
   - Erneut validieren

**Vorteil:** Du findest UI-Fehler SELBST, bevor User testet!

**Fallback:** Falls MCP nicht verfügbar → weiter zu Schritt 6 (User-Test)

---

#### 6. Setup-Abschluss (NUR wenn alle Tests ✅!)

**Wenn ALLE Validierungen erfolgreich:**

╔══════════════════════════════════════════════════════════╗
║  🚨 MANDATORY USER-APPROVAL CHECKPOINT (NICHT SKIPPEN!)  ║
╚══════════════════════════════════════════════════════════╝

Du bist an diesem Punkt angekommen:
✅ Alle Validierungen grün
✅ Server läuft
✅ API funktioniert
✅ Frontend lädt
✅ Alle Phasen (2-5) abgeschlossen

**⚠️ DU DARFST JETZT NICHT WEITERMACHEN!**

🚨 **DU DARFST NICHT EIGENSTÄNDIG ENTSCHEIDEN DASS DAS SETUP FERTIG IST!**

**WAS DU JETZT TUN MUSST:**

1. ✅ Sage dem User: "Bitte teste die Implementierung"
2. ✅ Gib konkrete Test-Anweisungen (curl-Commands, UI-Tests)
3. 🛑 **STOPP HIER - WARTE AUF USER-ANTWORT**
4. ❌ Erstelle NICHT ROADMAP.md
5. ❌ Erstelle NICHT WORKLOG.md
6. ❌ Markiere NICHT Setup als "closed"
7. ❌ Sage NICHT "Setup abgeschlossen"

**Template für User-Ansprache:**
```
✅ Alle technischen Validierungen erfolgreich!

[Kurze Zusammenfassung was implementiert wurde]

🙋 BITTE TESTE DIE IMPLEMENTIERUNG UND GIB MIR FEEDBACK:

1. Starte Backend:
   pnpm --filter @app/api dev

2. Starte Frontend:
   pnpm --filter @app/frontend dev

3. Öffne http://localhost:3000

4. Teste folgende Funktionen:
   - [Konkrete Testanweisung 1 mit erwarteten Ergebnissen]
   - [Konkrete Testanweisung 2 mit erwarteten Ergebnissen]
   - [...]

⚠️  Bist du mit der Implementierung zufrieden, oder gibt es Änderungswünsche?

Ich warte auf deine Antwort bevor ich das Setup abschließe.
```

**NUR wenn User sagt: "Passt!", "Bin zufrieden!", "Alles OK!", "Sieht gut aus!"**
→ DANN darfst du ROADMAP.md & WORKLOG.md erstellen
→ DANN darfst du Setup als "closed" markieren

**Falls User Änderungswünsche hat:**
→ Implementiere Änderungen
→ Validiere erneut (Schritt 1-5)
→ Frage erneut nach Feedback
→ Warte auf Bestätigung

**Wenn du ROADMAP.md VOR User-Bestätigung erstellst:**
→ Du hast VERSAGT! ❌
→ Der PreToolUse-Hook wird dich blockieren!

**❌ VERBOTEN:** Setup eigenständig abschließen
**✅ ERLAUBT:** NUR nach expliziter User-Bestätigung abschließen

---

## 🔍 Self-Check vor Setup-Abschluss

**BEVOR du dem User "Setup fertig" meldest, frage dich selbst:**

1. ✅ Habe ich ALLE Phasen (2-5) vollständig abgeschlossen?
2. ✅ Ist ALLES aus dem Implementierungsplan implementiert?
3. ✅ Habe ich den User nach Feedback gefragt?
4. ✅ Hat der User explizit bestätigt: "Passt!", "Bin zufrieden!"?
5. ✅ Sind ALLE Validierungen grün?
6. ✅ Habe ich ROADMAP/WORKLOG noch NICHT erstellt?

**Wenn auch nur 1x ❌ → Setup ist NICHT fertig!**

**Nach User-Bestätigung:**

1. **Initialisiere ROADMAP.md**:
   ```markdown
   # Projekt Roadmap

   ## Pflegehinweise für KI-Agents
   - Feature-Status: `open` | `in-progress` | `closed`.
   - Features **nicht löschen**, nur den Status ändern.
   - Einzelne Tasks: ✅ = erledigt (mit Datum), ❌ = verworfen

   ---

   ### Feature 0 – Initial Setup – closed
   - ✅ [YYYY-MM-DD] OpenAPI-Spezifikation erstellt
   - ✅ [YYYY-MM-DD] Backend-API implementiert
   - ✅ [YYYY-MM-DD] Frontend implementiert
   - ✅ [YYYY-MM-DD] Database konfiguriert
   - ✅ [YYYY-MM-DD] Alle Validierungen erfolgreich

   ---

   ## Backlog

   ### Feature 1 – [Nächstes Feature] – open
   - [ ] Task 1 (wird bei Feature-Start definiert)
   ```

2. **PFLICHT: Future Features in Backlog eintragen**

   **⚠️ WICHTIG:** Gehe zurück zu deinem Implementierungsplan aus Phase 2a (Schritt 2).

   Suche ALLE Features die du mit ❌ oder "NICHT im MVP" oder "Future Feature" oder ähnlich markiert hast.

   **Regel:** Trage **JEDES** dieser ausgeschlossenen Features als separaten Backlog-Eintrag in ROADMAP.md ein.

   **Format**:
   ```markdown
   ## Backlog

   ### Feature [N+1] – [Feature Name aus deinem Plan] – open
   - [ ] Tasks werden bei Feature-Start definiert

   ### Feature [N+2] – [Feature Name aus deinem Plan] – open
   - [ ] Tasks werden bei Feature-Start definiert
   ```

   **Wichtig:**
   - Übernimm EXAKT die Feature-Namen aus deinem Phase 2a Plan
   - Erfinde KEINE neuen Features
   - Trage NUR Features ein die DU in Phase 2a ausgeschlossen hast
   - Falls KEINE Features ausgeschlossen wurden → Backlog leer lassen

   **Zweck:** Neue Sessions sehen in ROADMAP.md die komplette Projekt-Roadmap ohne Kontext-Verlust.

3. **Initialisiere WORKLOG.md**:
   ```markdown
   # Worklog

   ## Implemented:

   ### YYYY-MM-DD - Initial Setup
   - **Was wurde gebaut**: [Kurze Beschreibung der App]
   - **Technische Änderungen**:
     - OpenAPI-Endpoints: [Liste der Endpoints]
     - Backend-Services: [Liste der Services]
     - Frontend-Komponenten: [Liste der Komponenten]
     - Database: JSON-DB mit [Collections]
   - **Architektur-Entscheidungen**: [Verweis auf ADRs falls vorhanden]

   ## Next:
   - Bereit für feature-basierte Weiterentwicklung
   ```

3. **Melde dem User**:
   ```
   ✅ Setup abgeschlossen!

   Alle Validierungen erfolgreich:
   - ✅ Database funktioniert
   - ✅ Build erfolgreich
   - ✅ Type-Check grün
   - ✅ Server läuft
   - ✅ Frontend lädt
   - ✅ Hauptfunktion getestet

   ROADMAP.md und WORKLOG.md wurden initialisiert.

   **Bereit für Feature-Entwicklung!**

   Ab dem nächsten Prompt läuft feature-basierte Entwicklung.
   Siehe AGENT-FEATURE.md für den Workflow.
   ```

**Wenn EINE Validierung fehlschlägt:**
- ❌ Setup ist NICHT abgeschlossen
- Behebe den Fehler
- Wiederhole Validation
- SAGE DEM USER NICHT "Setup abgeschlossen" wenn Validierung fehlschlägt!

---

## 🏗️ Wichtige Code-Konventionen (Setup)

**Siehe [CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md)** für alle Details.

### Kurzübersicht (⚠️ KRITISCH!)

| Thema | Regel |
|-------|-------|
| **Ports** | Frontend: 3000, API: 3001, Portal: 3002 (FEST!) |
| **ES Modules** | Kein `require.main === module` - direkt starten |
| **File System** | `mkdir(dirname(path), { recursive: true })` vor Schreiben |
| **Database Paths** | `__dirname`-relative, NICHT `process.cwd()` |
| **Naming** | Files: kebab-case, Classes: PascalCase, Functions: camelCase |

---

## ⚠️ HÄUFIGE FEHLER & LÖSUNGEN

**Diese Fehler passieren oft - vermeide sie!**

---

### Fehler 1: Phasen überspringen

**Symptom:**
- Frontend wird übersprungen oder in Backlog geschoben ("Feature 1 - Frontend")
- Portal wird übersprungen obwohl im Plan
- Setup wird als "closed" markiert obwohl MVP unvollständig

**Grund:**
- Token-Limit-Panik: "Ich habe nicht genug Tokens für Frontend"
- Falsche Annahme: "Backend = Setup, Frontend = Feature 1"
- Falsche Annahme: "Frontend ist zu komplex, mache ich später"

**Lösung:**
```markdown
✅ IMMER alle Phasen (2-5) durchlaufen
✅ Bei Token-Limit: User fragen, NICHT überspringen!
✅ Frontend ist Teil von Phase 4 → MVP!
✅ Portal (wenn im Plan) ist Teil von Phase 5 → MVP!

❌ NIEMALS Phasen überspringen
❌ NIEMALS "Coming Soon" für MVP-Features
❌ NIEMALS Setup als "closed" wenn MVP unvollständig
```

**Verweis:** Siehe Phase-Übergangs-Checkliste (Abschnitt 3 & 4)

---

### Fehler 2: Vorzeitige ROADMAP/WORKLOG-Erstellung

**Symptom:**
- ROADMAP.md wird erstellt VOR User-Feedback
- WORKLOG.md wird erstellt VOR User-Bestätigung
- Setup wird als "closed" markiert ohne User zu fragen

**Grund:**
- KI denkt: "Alle Tests grün → Setup ist fertig"
- KI übersieht: "WARTE auf User-Antwort"
- KI will "ordentlich abschließen"

**Lösung:**
```markdown
✅ ERST: Technische Validierungen (build, tests, server)
✅ DANN: User fragen "Bitte teste die Implementierung"
✅ WARTE: Auf User-Antwort (NICHT weitermachen!)
✅ NUR bei User-Bestätigung: ROADMAP/WORKLOG erstellen

❌ NIEMALS ROADMAP.md vor User-Feedback erstellen
❌ NIEMALS WORKLOG.md vor User-Bestätigung erstellen
❌ NIEMALS Setup als "closed" ohne User-Approval
```

**Hook-Protection:**
- PreToolUse hook blockiert `Write` von ROADMAP.md/WORKLOG.md
- PreToolUse hook blockiert `Edit` von ROADMAP.md (Phase → closed)
- Hook zeigt Error-Message mit Pflicht-Workflow

**Verweis:** Siehe Phase 6 - Setup-Abschluss (Zeile 638-720)

---

### Fehler 3: MVP-Scope falsch interpretiert

**Symptom:**
- Frontend wird in Backlog geschoben ("Feature 1 - Frontend")
- Portal wird in Backlog geschoben ("Feature 1 - Admin Portal")
- Entities werden in Backlog geschoben ("Feature 1 - User-Management")

**Grund:**
- KI denkt: "Backend ist Setup, Rest sind Features"
- KI verwechselt MVP mit "nur API"
- KI kennt MVP-Definition nicht

**Lösung:**
```markdown
MVP = ALLES was in Phase 2-5 des Implementierungsplans steht!

✅ Phase 2: API-Design → MVP
✅ Phase 3: Backend → MVP
✅ Phase 4: Frontend → MVP (NICHT "Feature 1"!)
✅ Phase 5: Portal → MVP (wenn im Plan!)

Backlog ist NUR für:
- Features die NACH Setup kommen
- Features die User explizit als "später" markiert hat
```

**Verweis:** Siehe Schritt 2.0 - MVP-Definition klären (Zeile 210-228)

---

### Fehler 4: Token-Limit ignorieren

**Symptom:**
- KI sieht Token-Warnung aber macht weiter
- KI schreibt extrem lange Dateien
- KI crasht mitten in Phase

**Grund:**
- KI denkt: "Ich schaffe das noch"
- KI kennt Token-Strategie nicht

**Lösung:**
```markdown
Bei Token-Limit-Warnung (<20.000 Tokens):

OPTION 1: User fragen (EMPFOHLEN)
"⚠️ Token-Limit-Warnung: Noch ~15.000 Tokens übrig.
Ich kann entweder:
A) Weitermachen (riskiere Abbruch)
B) Pause, du startest neue Session für [Phase]
Was möchtest du?"

OPTION 2: Kompaktere Implementierung
- Weniger Kommentare
- Kürzere Namen
- Aber: NIEMALS Phasen überspringen!
```

**Verweis:** Siehe Phase-Übergangs-Checkliste (Abschnitt 3)

---

### Fehler 5: TypeScript-Fehler ignorieren

**Symptom:** `pnpm dev` funktioniert, aber `pnpm -r build` schlägt fehl

**Lösung:**
- IMMER `pnpm -r build` vor Phase-Wechsel ausführen
- Build MUSS grün sein bevor Setup abgeschlossen wird

**Häufige TS-Fehler:** Siehe [COMMON-PITFALLS.md](COMMON-PITFALLS.md)
- TS6133: Variable nutzen, `_` prefix, oder löschen
- TS2742: Explizite Type-Annotation hinzufügen

---

### Fehler 6: Database-Ordner nicht erstellt

**Symptom:** `ENOENT: no such file or directory` bei Database-Init

**Lösung:** `mkdir(dirname(dbPath), { recursive: true })` in `Database.init()`

**Details:** Siehe [COMMON-PITFALLS.md](COMMON-PITFALLS.md) - Sektion "Database Init Failure"

---

## 📋 Checkliste: Fehler vermeiden

**Vor jedem Phasen-Wechsel:**

- [ ] Self-Check durchgeführt? → Siehe Phase-Übergangs-Checkliste
- [ ] MVP-Scope klar? → Siehe Schritt 2.0 - MVP-Definition
- [ ] Build grün? → `pnpm -r build`
- [ ] TypeCheck grün? → `pnpm -r typecheck`
- [ ] Database-Test grün? → `pnpm --filter @app/database test:init`
- [ ] Token-Limit OK (>20k)? → Sonst User fragen

**Vor Setup-Abschluss:**

- [ ] ALLE Phasen (2-5) abgeschlossen?
- [ ] User nach Feedback gefragt?
- [ ] Konkrete Test-Anweisungen gegeben?
- [ ] User-Bestätigung erhalten?
- [ ] Auf User-Antwort gewartet?
- [ ] DANN: ROADMAP/WORKLOG erstellen

---

## 🔒 Guardrails & Sicherheit

### Automatisch geprüft (via guardrails.json):
- ❌ Hardcoded Secrets (Passwörter, API-Keys)
- ❌ `eval()` oder `Function()` (dynamische Code-Execution)
- ❌ Sensible Daten in Console-Logs

### Nur diese Dateien darfst du ändern:
- Source-Code (`*.ts`, `*.tsx`, `*.js`, `*.jsx`)
- Konfiguration (`*.json`, `*.yaml`, `*.config.*`)
- Dokumentation (`*.md`)

### Diese Dateien sind blockiert:
- `.git/**`, `node_modules/**`, `pnpm-lock.yaml`
- `dist/**`, `build/**`, `cdk.out/**`
- `.env`, `.env.*`

**Wichtig für Setup:**
- Guardrails laufen automatisch bei jedem Code-Edit
- Bei Verstoß wird Edit blockiert
- Siehe `guardrails.json` im Root für Details

---

## ✅ Setup-Erfolgskriterien

Ein Setup ist **erfolgreich abgeschlossen**, wenn:

✅ Alle 6 Phasen durchlaufen
✅ Phase 6: Alle Validierungen grün
✅ `pnpm -r build` erfolgreich
✅ `pnpm -r typecheck` ohne Errors
✅ Backend startet auf Port 3001
✅ Frontend startet auf Port 3000
✅ Hauptfunktion manuell getestet
✅ Database Persistenz funktioniert
✅ ROADMAP.md initialisiert (Feature 0 closed)
✅ WORKLOG.md initialisiert

**Erst DANN: Setup abgeschlossen ✅**

---

## 🔄 Nach Setup

**Ab dem nächsten User-Prompt:**
- Feature-Modus ist aktiv
- Siehe [AGENT-FEATURE.md](AGENT-FEATURE.md) für Workflow
- Hook-System aktiviert Feature-Enforcement
- ROADMAP.md + WORKLOG.md werden kontinuierlich gepflegt

---

**Version**: 1.0
**Letzte Aktualisierung**: 2025-10-08
**Nächster Schritt**: Feature-basierte Entwicklung (siehe AGENT-FEATURE.md)