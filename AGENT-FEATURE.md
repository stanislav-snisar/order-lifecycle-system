# KI-Agent Instruktionen: Feature-Modus

Diese Datei beschreibt den **Feature-Modus** für strukturierte Weiterentwicklung nach initialem Setup.

**Wann nutzen:** Nach erfolgreichem Setup - Wenn ROADMAP.md existiert mit abgeschlossenem "Feature 0".

**Vor Feature-Modus:** Siehe [AGENT-SETUP.md](AGENT-SETUP.md) für initiales Setup.

---

## 🎯 Ziel des Feature-Modus

**Feature-Modus = Strukturierte, testbare, dokumentierte Weiterentwicklung**

- Jedes Feature ist **klein, testbar, isoliert**
- ROADMAP.md wird **kontinuierlich gepflegt**
- WORKLOG.md wird **nach Feature-Abschluss** aktualisiert
- Alle Änderungen sind **nachvollziehbar & dokumentiert**

---

## 🔀 Session-Trennung: Planning vs. Implementation

**Kernkonzept:** Feature-Entwicklung ist in **zwei Sessions** aufgeteilt!

| Session | Phase | Zweck |
|---------|-------|-------|
| **Session 1** | **Planning** | Anforderungen analysieren, Plan erstellen, User-Review |
| **Session 2** | **Implementation** | Plan laden, Tasks abarbeiten, Validation |

**Warum getrennte Sessions?**
- **Maximaler Kontext für Planung**: Architektur, bestehende Features, Abhängigkeiten
- **Maximaler Kontext für Code**: Implementation, Tests, Debugging
- **Keine Token-Verschwendung**: Kein Planungs-Kontext beim Coden

**Planning-Session starten:** `/plan` oder `/plan <feature-name>`

**Hook-Enforcement:**
- In Planning-Session: Code-Edits sind **blockiert**
- Nur `.claude/plans/*.md` darf geschrieben werden

---

## 📚 Pflicht-Lektüre für Feature-Entwicklung

**Bei Session-Start IMMER prüfen:**

1. **`.claude/plans/*.md`** - Gibt es offene Pläne? → Implementation starten!
2. **PROJECT-RULES.md** - Regelwerk-Index
3. **.claude/rules/CORE-WORKFLOW.md** - Feature-Workflow
4. **ROADMAP.md** - Aktuelle Phase & offene Tasks
5. **WORKLOG.md** - Was bereits implementiert wurde
6. **ADR-Template.md** - Architektur-Entscheidungen & Tech-Stack
7. **packages/*/README.md** - Package-Spezifikationen (falls relevant)

**Zusätzlich bei Code-Implementierung:**
- **.claude/rules/CODE-CONVENTIONS.md** - Code-Patterns
- **.claude/rules/VALIDATION-RULES.md** - Vor Feature-Abschluss

---

## 🔄 Feature-Workflow (5 Schritte)

### Schritt 0: Planning-Session (eigene Session!)

**⚠️ PFLICHT vor jeder Implementation!**

**Skill:** `/plan` oder `/plan <feature-name>`

**Planning-Session Ablauf:**

1. **Kontext lesen**
   - CLAUDE.md (Template-Regeln)
   - ADR-Template.md (aktueller Tech-Stack)
   - ROADMAP.md (bestehende Features)
   - packages/*/README.md (falls relevant)

2. **Feature analysieren**
   - Was will der User bauen?
   - Welche Packages sind betroffen?
   - Gibt es Abhängigkeiten?

3. **Implementierungsplan erstellen**
   - Format: `.claude/plans/TEMPLATE.md`
   - Detaillierte Tasks mit Abhängigkeiten
   - Validation-Kriterien

4. **Plan dem User präsentieren**
   - Offene Fragen klären
   - Bei Feedback: Plan überarbeiten

5. **Bei User-Zufriedenheit: Plan speichern**
   - Datei: `.claude/plans/<feature-name>.md`
   - Status: "APPROVED"

6. **Session beenden!**
   - Informiere User: "Neue Session für Implementation starten"

**🚫 BLOCKIERT in Planning-Session:**
- Code schreiben
- ROADMAP.md ändern
- WORKLOG.md aktualisieren

**Siehe:** `.claude/commands/plan.md` für Details

---

### Schritt 1: Plan laden (Implementation-Session)

**User startet neue Session** (nach Planning)

**KI macht:**

1. **Offene Pläne prüfen**: `.claude/plans/*.md`
2. **Plan lesen**: `.claude/plans/<feature-name>.md`
3. **ROADMAP.md Phase erstellen**:

   ```markdown
   ### Feature X - [Feature-Name] - in-progress
   - [ ] [Task aus Plan]
   - [ ] [Task aus Plan]
   - [ ] Tests schreiben
   - [ ] Validation durchführen
   ```

4. **State-Datei löschen** (falls vorhanden): `.claude/state/planning-active.txt`
5. **Bei Architektur-Entscheidungen:** ADR in ADR-Template.md erstellen

---

### Schritt 2: Feature implementieren

**Arbeite Tasks aus ROADMAP.md ab - EINEN nach dem anderen!**

**Wichtig:**
- Nur **EINEN Task gleichzeitig** auf `in-progress` setzen
- Nach Abschluss: Task als ✅ markieren **mit Datum**
- Dann nächsten Task

**Beispiel:**
```markdown
### Feature 1 - Task-Suche - in-progress
- ✅ [2025-10-08] OpenAPI erweitern (GET /tasks?search=...)
- in-progress Backend: Search-Handler implementieren
- [ ] Frontend: SearchField Komponente
- [ ] Tests
- [ ] Validation
```

**Code-Konventionen beachten:**
- Siehe `.claude/rules/CODE-CONVENTIONS.md`
- ES Modules, File System, Ports, Naming, etc.

---

### Schritt 3: Feature validieren

**Wenn alle Tasks implementiert → Validation durchführen!**

**Pflicht-Checks (siehe `.claude/rules/VALIDATION-RULES.md`):**

1. ✅ Build läuft: `pnpm -r build`
2. ✅ Type-Check: `pnpm -r typecheck`
3. ✅ Tests grün: `pnpm test`
4. ✅ Server startet ohne Errors
5. ✅ Frontend lädt ohne Errors
6. ✅ Feature manuell getestet (funktioniert wie erwartet)

**Wenn EINER dieser Checks fehlschlägt:**
- ❌ Feature ist NICHT fertig
- Behebe Fehler
- Wiederhole Validation
- SAGE DEM USER NICHT "Feature fertig" wenn Validation fehlschlägt!

---

#### Chrome MCP Validation (EMPFOHLEN)

**Falls Chrome MCP verfügbar (`.mcp.json` + Chrome Browser offen):**

Teste das Feature selbst **BEVOR** du den User fragst:

1. **Navigiere zu relevanter Seite:**
   ```
   navigate_page → http://localhost:3000/[feature-route]
   take_snapshot
   ```

2. **Führe Feature-spezifische Aktionen aus:**
   - Nutze `click`, `fill` für Interaktionen
   - Mache nach jeder Aktion `take_snapshot`

3. **Prüfe Console auf Errors:**
   ```
   list_console_messages(types=["error"])
   ```

4. **Prüfe Network-Requests:**
   ```
   list_network_requests(resourceTypes=["fetch", "xhr"])
   ```
   - Alle Requests erfolgreich (200 OK)?

5. **Bei Erfolg:** Screenshot als Dokumentation
   ```
   take_screenshot(filePath=".claude/validation/feature-success.png")
   ```

**Erst wenn MCP-Tests erfolgreich → User um Feedback bitten**

**Fallback:** Falls MCP nicht verfügbar → direkt zum User-Test

---

**ERST wenn alle Validierungen ✅:**

**⚠️ MANDATORY: Feature-Abnahme vom User (NICHT ÜBERSPRINGEN!)**

🚨 **DU DARFST NICHT EIGENSTÄNDIG ENTSCHEIDEN DASS DAS FEATURE FERTIG IST!**

**PFLICHT-WORKFLOW:**

1. **Sage dem User was implementiert wurde:**
   - Kurze Zusammenfassung der Änderungen
   - Welche Endpoints hinzugefügt/geändert wurden
   - Welche UI-Komponenten neu/geändert sind

2. **Gib konkrete Test-Anweisungen:**
   ```
   🙋 BITTE TESTE DIE IMPLEMENTIERUNG:

   1. Starte Backend (falls nicht läuft):
      pnpm --filter @app/api dev

   2. Starte Frontend (falls nicht läuft):
      pnpm --filter @app/frontend dev

   3. Öffne http://localhost:3000

   4. Teste folgende Funktionen:
      - [Konkrete Testanweisung 1]
      - [Konkrete Testanweisung 2]
      - [...]

   ⚠️  Bist du mit der Implementierung zufrieden, oder gibt es Änderungswünsche?

   Ich warte auf deine Antwort bevor ich das Feature abschließe.
   ```

3. **WARTE auf User-Antwort!**
   - Falls User zufrieden ("Passt!", "Sieht gut aus!", "Alles OK!"):
     → Dann darfst du mit Schritt 4 "Feature abschließen" fortfahren
   - Falls User Änderungswünsche hat:
     → Plane Änderungen
     → Implementiere sie
     → Validiere erneut (alle Tests)
     → Frage erneut nach Feedback
     → Warte auf Bestätigung

**❌ VERBOTEN:** Feature eigenständig abschließen
**✅ ERLAUBT:** NUR nach expliziter User-Bestätigung abschließen

---

### Schritt 4: Feature abschließen

**NUR wenn alle Validierungen ✅:**

1. **ROADMAP.md aktualisieren**:
   - Alle Tasks als ✅ markiert (mit Datum)
   - Phase-Status auf `closed` setzen

   ```markdown
   ### Feature 1 - Task-Suche - closed
   - ✅ [2025-10-08] OpenAPI erweitert
   - ✅ [2025-10-08] Backend implementiert
   - ✅ [2025-10-08] Frontend implementiert
   - ✅ [2025-10-08] Tests geschrieben
   - ✅ [2025-10-08] Validation erfolgreich
   ```

2. **WORKLOG.md aktualisieren**:
   ```markdown
   ### 2025-10-08 - Task-Suche
   - **Was wurde gebaut**: Suchfunktion für Tasks nach Titel/Beschreibung
   - **Technische Änderungen**:
     - Neue API-Endpoint: GET /api/v1/tasks?search=query
     - Backend: TaskService.searchTasks() Methode
     - Frontend: SearchField Komponente in TaskList
     - Tests: TaskService.test.ts, SearchField.test.tsx
   - **Architektur-Entscheidungen**: Keine (kleineres Feature)
   ```

   **Automatische Archivierung:** Bei Feature-Close wird geprüft ob "## Implemented:" mehr als 10 Einträge hat.
   Falls ja: Älteste Einträge werden automatisch nach WORKLOG-ARCHIVED.md verschoben.
   ("## Next:" wird dabei ignoriert - bleibt immer in WORKLOG.md)

3. **User informieren**:
   ```
   ✅ Feature 1 - Task-Suche abgeschlossen!

   Alle Validierungen erfolgreich:
   - ✅ Build erfolgreich
   - ✅ Type-Check grün
   - ✅ Tests grün
   - ✅ Server läuft
   - ✅ Feature funktioniert

   ROADMAP.md und WORKLOG.md wurden aktualisiert.

   Bereit für nächstes Feature!
   ```

---

## 🔒 Guardrails & Sicherheit (automatisch aktiv)

**Guardrails gelten auch im Feature-Modus** (siehe AGENT-SETUP.md für Details):

- ❌ Hardcoded Secrets blockiert (Passwörter, API-Keys)
- ❌ `eval()` oder `Function()` blockiert
- ❌ Sensible Daten in Console-Logs blockiert
- ❌ Geschützte Dateien blockiert (`.git/**`, `node_modules/**`, `.env`)

**Wichtig:**
- Guardrails laufen automatisch bei jedem Code-Edit
- Bei Verstoß wird Edit blockiert
- Siehe `guardrails.json` im Root für Details

---

## 📋 Feature-Größe & Best Practices

### Ideale Feature-Größe

**✅ Gute Feature-Größe:**
- 1-3 Stunden Implementierung
- 3-5 Tasks in ROADMAP
- Klar abgrenzbar & testbar
- Ein konkretes User-Problem gelöst

**❌ Zu große Features:**
- Mehrere Tage Implementierung
- 10+ Tasks
- Mehrere unabhängige Funktionen

**Lösung:** Großes Feature in mehrere kleine Features aufteilen!

**Beispiel:**
```
❌ Zu groß: "User-Authentication System"

✅ Besser aufteilen:
  - Feature 1: Login-API & JWT-Tokens
  - Feature 2: Frontend Login-Form
  - Feature 3: Protected Routes
  - Feature 4: Logout & Token-Refresh
```

---

### Task-Markierungen

- `[ ]` = offen
- `in-progress` = aktuell in Arbeit (**nur EINER gleichzeitig!**)
- `✅ [YYYY-MM-DD]` = erledigt
- `❌ [YYYY-MM-DD]` = verworfen

---

### ROADMAP.md Status-Werte

- `open`: Phase geplant, noch nicht gestartet
- `in-progress`: Aktuell in Bearbeitung
- `closed`: Abgeschlossen und getestet

---

## 🔒 Hook-Enforcement (automatisch)

**Im Feature-Modus laufen automatisch Hooks:**

### UserPromptSubmit Hook
- Läuft vor jedem User-Prompt
- Prüft: Existiert ROADMAP.md? Hat aktive Phase?
- Injiziert automatisch Regelwerk-Kontext
- **Du musst nichts manuell machen - Hook läuft automatisch!**

### PreToolUse Hook
- Läuft vor jedem Edit/Write
- Blockiert Code-Änderungen ohne aktiven ROADMAP Task
- Blockiert Architektur-Änderungen ohne ADR
- **Du musst nichts manuell machen - Hook läuft automatisch!**

**Konfiguration:** `.claude/rules/enforcement-rules.json`

---

## 🎯 Typische Feature-Szenarien

### Neues API-Endpoint

```markdown
### Feature X - User-Profil API - in-progress
- [ ] OpenAPI erweitern (GET /users/{id}, PUT /users/{id})
- [ ] Backend: UserProfileHandler
- [ ] Backend: UserProfileService
- [ ] Tests: UserProfileService.test.ts
- [ ] Validation
```

### Neue UI-Komponente

```markdown
### Feature X - Task-Filter UI - in-progress
- [ ] OpenAPI prüfen (Endpoint vorhanden?)
- [ ] Frontend: FilterPanel Komponente
- [ ] Frontend: Integration in TaskList
- [ ] Tests: FilterPanel.test.tsx
- [ ] Validation
```

### Bug-Fix

```markdown
### Feature X - Fix: Login-Timeout Bug - in-progress
- [ ] Bug analysieren & reproduzieren
- [ ] Backend: Token-Expiry Fix
- [ ] Tests: Token-Expiry Test hinzufügen
- [ ] Validation
```

### Package-Swap (Hot-Swap)

```markdown
### Feature X - Frontend: React → Svelte - in-progress
- [ ] ADR erstellen (Architektur-Entscheidung!)
- [ ] packages/frontend/README.md updaten (Svelte-Specs)
- [ ] Svelte-App erstellen (gleiche APIs nutzen!)
- [ ] package.json + vite.config.ts
- [ ] Components migrieren
- [ ] Tests migrieren
- [ ] Validation
```

---

## ✅ Feature-Erfolgskriterien

Ein Feature ist **erfolgreich abgeschlossen**, wenn:

✅ Alle Tasks in ROADMAP.md als ✅ markiert
✅ `pnpm -r build` erfolgreich
✅ `pnpm -r typecheck` ohne Errors
✅ `pnpm test` grün
✅ Server läuft ohne Errors
✅ Frontend lädt ohne Errors
✅ Feature manuell getestet & funktioniert
✅ ROADMAP.md Phase auf `closed` gesetzt
✅ WORKLOG.md mit Feature-Eintrag aktualisiert

**Erst DANN: Feature abgeschlossen ✅**

---

## 🔄 Feature-Iterationen

**Was wenn Feature während Implementierung wächst?**

**Option 1:** Tasks in ROADMAP ergänzen
```markdown
### Feature 1 - Task-Suche - in-progress
- ✅ [2025-10-08] OpenAPI erweitert
- ✅ [2025-10-08] Backend implementiert
- in-progress Frontend implementiert
- [ ] Tests
- [ ] Validation
- [ ] **NEU**: Suche nach Datum hinzufügen (entdeckt während Impl.)
```

**Option 2:** Neues Follow-Up Feature erstellen
```markdown
### Feature 1 - Task-Suche (Basis) - closed
- ✅ [2025-10-08] Suche nach Titel/Beschreibung

### Feature 2 - Task-Suche erweitert - open
- [ ] Suche nach Datum
- [ ] Suche nach Status
```

**Empfehlung:** Option 2 (kleinere, abgeschlossene Features)

---

## 📋 Do's & Don'ts

### ✅ DO

- **Klein & fokussiert**: Ein Feature = Eine Funktion
- **ROADMAP aktuell halten**: Nach jedem Task
- **Tests während Entwicklung**: Nicht nachträglich
- **Validation vor Abschluss**: Immer!
- **WORKLOG nach Feature**: Dokumentiere was gebaut wurde

### ❌ DON'T

- Feature implementieren ohne ROADMAP-Phase
- Mehrere Tasks gleichzeitig auf `in-progress`
- Feature als "fertig" markieren ohne Validation
- WORKLOG vergessen
- Tests nachträglich schreiben
- Große Monolith-Features

---

## 🆘 Bei Problemen

1. **Build-Fehler**: Siehe `.claude/rules/VALIDATION-RULES.md`
2. **Code-Konventionen unklar**: Siehe `.claude/rules/CODE-CONVENTIONS.md`
3. **Workflow unklar**: Siehe `.claude/rules/CORE-WORKFLOW.md`
4. **User fragen**: Bei Unklarheiten lieber nachfragen!

---

## 🔗 Siehe auch

- [AGENT-SETUP.md](AGENT-SETUP.md) - Setup-Modus (vor Feature-Modus)
- [PROJECT-RULES.md](PROJECT-RULES.md) - Regelwerk-Index
- [CORE-WORKFLOW.md](.claude/rules/CORE-WORKFLOW.md) - Detaillierter Feature-Workflow
- [CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md) - Code-Patterns
- [VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md) - Validation-Checks

---

**Version**: 1.0
**Letzte Aktualisierung**: 2025-10-08
**Nächster Schritt**: Feature implementieren & dokumentieren