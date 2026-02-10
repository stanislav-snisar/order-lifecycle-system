# Core Workflow Regeln

## Feature-basiertes Arbeiten

**Grundprinzip**: Alle Änderungen erfolgen in abgeschlossenen, testbaren Features.

---

## Planning-Session Workflow (PFLICHT!)

### Wann nutzen?
- **Vor JEDEM neuen Feature**
- Skill: `/plan` oder `/plan <feature-name>`

### Session-Trennung

| Session | Phase | Kontext-Fokus |
|---------|-------|---------------|
| **Session 1** | Planning | Architektur, Abhängigkeiten, Planung |
| **Session 2** | Implementation | Code, Tests, Debugging |

### Planning-Session Ablauf

1. **Kontext lesen**
   - CLAUDE.md (Template-Regeln)
   - ADR-Template.md (Tech-Stack)
   - ROADMAP.md (bestehende Features)

2. **Feature analysieren**
   - Was soll gebaut werden?
   - Welche Packages betroffen?

3. **Implementierungsplan erstellen**
   - Format: `.claude/plans/TEMPLATE.md`
   - Tasks mit Abhängigkeiten

4. **Plan präsentieren & User-Feedback**
   - Bei Änderungen: überarbeiten

5. **Bei Zufriedenheit: Plan speichern**
   - Datei: `.claude/plans/<feature-name>.md`

6. **SESSION BEENDEN**

### Was ist BLOCKIERT in Planning-Session?

❌ Code schreiben
❌ ROADMAP.md ändern
❌ WORKLOG.md aktualisieren

**Hook-Enforcement**: Nur `.claude/plans/*.md` erlaubt!

---

## Implementation-Workflow (nach Planning)

### Workflow-Schritte

1. **Feature starten** (aus Plan)
   - Plan aus `.claude/plans/` laden
   - Neue Phase in ROADMAP.md erstellen mit Status `in-progress`
   - Tasks aus Plan übernehmen
   - Bei Architektur-Entscheidungen: ADR in ADR-Template.md erstellen

2. **Feature entwickeln**
   - Einen Task nach dem anderen abarbeiten
   - Task in ROADMAP.md als `in-progress` markieren (nur EINER gleichzeitig)
   - Code implementieren
   - Tests schreiben
   - Task als ✅ erledigt markieren (mit Datum)

3. **Feature abschließen** ⚠️ USER-APPROVAL PFLICHT!
   - ALLE Tasks in Phase müssen ✅ sein
   - Technische Validierungen durchführen (siehe VALIDATION-RULES.md)
   - **User um Feedback bitten**: "Ich habe X implementiert. Bitte teste Y und gib Feedback"
   - **Auf User-Antwort warten!**
   - Falls Änderungen gewünscht → implementieren, erneut validieren, erneut fragen
   - **NUR wenn User zufrieden**:
     - WORKLOG.md mit technischen Änderungen aktualisieren
     - Phase in ROADMAP.md auf `closed` setzen
   - **Hook-Enforcement**: PreToolUse blockiert Abschluss ohne User-Approval!

---

## ROADMAP.md Pflicht

**Wann aktualisieren**: Bei jedem Feature-Start, nach jedem Task, beim Abschluss

### Status-Werte
- `open`: Phase geplant, noch nicht gestartet
- `in-progress`: Aktuell in Bearbeitung
- `closed`: Abgeschlossen und getestet

### Task-Markierungen
- `[ ]` = offen
- `in-progress` = aktuell in Arbeit (nur EINER!)
- `✅ [YYYY-MM-DD]` = erledigt
- `❌ [YYYY-MM-DD]` = verworfen

### Beispiel
```markdown
### Phase 1 – User Authentication – in-progress
- ✅ [2025-10-08] API-Endpoints definieren (openapi.yaml)
- in-progress Backend-Handler implementieren
- [ ] Frontend Login-Komponente
- [ ] Tests schreiben
```

---

## WORKLOG.md Pflicht

**Wann aktualisieren**: Nach Abschluss eines Features (Phase `closed`)

### Struktur
```markdown
### YYYY-MM-DD - Feature-Name
- **Was wurde gebaut**: Kurze Beschreibung
- **Technische Änderungen**:
  - Neue API-Endpoints: `/api/v1/auth/login`, `/api/v1/auth/logout`
  - Neue Komponenten: `LoginForm.tsx`, `AuthContext.tsx`
  - Neue Dependencies: `bcrypt`, `jsonwebtoken`
- **Architektur-Entscheidungen**: Verweis auf ADR-0005
```

### WORKLOG-Archivierung

- WORKLOG.md "## Implemented:" enthält max. **10 aktuelle Einträge**
- "## Next:" zählt NICHT und bleibt immer in WORKLOG.md
- Bei Feature-Close: Automatische Archivierung wenn Threshold überschritten
- Ältere Einträge werden nach **WORKLOG-ARCHIVED.md** verschoben (vollständig)
- WORKLOG-ARCHIVED.md: Nur lesen wenn User nach älteren Änderungen fragt

**Konfiguration** (enforcement-rules.json):
```json
"worklog_archiving": {
  "enabled": true,
  "max_entries": 10,
  "archive_file": "WORKLOG-ARCHIVED.md"
}
```

---

## ADR-Template.md Pflicht

**Wann erstellen**: Bei wichtigen Architektur-Entscheidungen

### Wann ist es eine Architektur-Entscheidung?
- Package-Wechsel (z.B. React → Svelte)
- Database-Migration (z.B. JSON-DB → PostgreSQL)
- Technologie-Änderung (z.B. Express → Fastify)
- Neue Infrastruktur-Komponente
- Sicherheits-relevante Änderung
- API-Design-Entscheidung mit weitreichenden Folgen

### Template nutzen
Siehe [ADR-Template.md](../../ADR-Template.md) für Struktur.

---

## Validation-Workflow

Nach jedem Feature MUSS VALIDATION-RULES.md durchgegangen werden:

1. ✅ Build läuft (`pnpm -r build`)
2. ✅ Tests grün (`pnpm test`)
3. ✅ Type-Check grün (`pnpm typecheck`)
4. ✅ Server startet ohne Errors
5. ✅ Frontend lädt ohne Errors
6. ✅ Hauptfunktion manuell getestet
7. ✅ ROADMAP.md aktualisiert
8. ✅ WORKLOG.md aktualisiert

**Wenn auch nur EINER dieser Punkte ❌ ist → Feature ist NICHT fertig!**

---

## Enforcement

Diese Regeln werden durch Hooks automatisch geprüft:

- **UserPromptSubmit Hook**:
  - Injiziert Regelwerk-Kontext in jeden Prompt
  - Erkennt Planning-Mode und injiziert spezielle Instruktionen
  - Erstellt State-Datei bei `/plan` Command

- **PreToolUse Hook**:
  - **Planning-Mode**: Blockiert alle Code-Edits (nur `.claude/plans/` erlaubt)
  - **Implementation-Mode**: Blockiert Code-Edits ohne aktiven ROADMAP Task
  - Blockiert Feature-Close ohne User-Approval

- **PostToolUse Hook**: Erinnert nach 5 Edits an ROADMAP/WORKLOG Update

### Planning-Mode State

- **Aktivierung**: `/plan` Command → `.claude/state/planning-active.txt` erstellt
- **Deaktivierung**: State-Datei manuell löschen nach Plan-Speicherung
- **Prüfung**: PreToolUse Hook prüft State-Datei

Konfiguration: `.claude/rules/enforcement-rules.json`
