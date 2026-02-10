# Template Rework - ROADMAP

## Projekt-Übersicht

Überarbeitung des AI-First Monorepo Templates für bessere Token-Effizienz, erweiterte Workflows und saubere Projekt-Übergabe.

---

## Template-Kontext (für neue Sessions)

### Was ist dieses Template?
- **AI-first Monorepo** für Full-Stack-Entwicklung
- **Hot-Swap Package System**: Jedes Package austauschbar via README-Contracts
- **5 Packages**: openapi, database, api, frontend, routes-portal
- **2 Workflow-Modi**: Setup-Modus (6 Phasen) + Feature-Modus (4 Schritte)
- **Hook-System**: Automatische Regelprüfung (UserPromptSubmit, PreToolUse)

### Wichtige Dateien (nach Phase 10)
| Datei | Zweck | Zeilen | Status |
|-------|-------|--------|--------|
| CLAUDE.md | Entry Point für KI + Hot-Swap-Konzept | ~395 | ✅ Erweitert (Phase 4) |
| ADR-Template.md | Architektur-Entscheidungen + Tech-Stack | 67 | ✅ Erweitert (Phase 4) |
| AGENT-SETUP.md | 6-Phasen Setup-Workflow | 1104 | OK (Workflow-Schritte wichtig) |
| AGENT-FEATURE.md | Feature-Workflow | ~520 | ✅ Aktualisiert (Phase 3) - 5-Schritte-Workflow |
| WORKFLOW-MODES.md | Modi-Erklärung | 306 | ✅ Aktualisiert (Phase 4) |
| PROJECT-RULES.md | Regel-Index + Session-Checklist | 208 | ✅ Aktualisiert (Phase 4) |
| COMMON-PITFALLS.md | Troubleshooting-Referenz | 146 | ✅ NEU |
| AGENT.md | Router-Datei | 104 | ✅ Optimiert |
| CODE-CONVENTIONS.md | Code-Patterns | 248 | OK |
| CORE-WORKFLOW.md | Workflow-Details + Planning-Session | ~180 | ✅ Erweitert (Phase 3) |
| VALIDATION-RULES.md | Validation-Checkliste | 130 | ✅ Erweitert |
| WORKLOG.md | Template-Vorlage für Implementierungs-Log | ~31 | ✅ Bereinigt (Phase 9) |
| WORKLOG-ARCHIVED.md | Archiv für alte WORKLOG-Einträge | ~11 | OK |
| .claude/commands/plan.md | /plan Skill | ~180 | ✅ NEU (Phase 3) |
| .claude/plans/TEMPLATE.md | Plan-Template | ~80 | ✅ NEU (Phase 3) |

**Gelöschte Dateien:**
- ~~PROMPT-ADDON.md~~ → Session-Checklist nach PROJECT-RULES.md
- ~~CHECKLIST.md~~ → In VALIDATION-RULES.md integriert
- ~~ARCHITECTURE.md~~ → Hot-Swap-Konzept nach CLAUDE.md (Phase 4)

### Code-Konventionen (kritisch!)
```typescript
// ES Modules - KEIN require.main!
app.listen(PORT);  // ✅

// File System - IMMER mkdir!
await mkdir(dirname(dbPath), { recursive: true });  // ✅

// Database Path - __dirname, NICHT process.cwd()!
const dbPath = join(__dirname, '../data/db.json');  // ✅
```

### Feste Ports
- Frontend: 3000
- API: 3001
- Portal: 3002

---

## Phase 1 – Grundlagen & Aufräumen (Token-Optimierung) – closed ✅

### Ziele
- ✅ KI-relevante Dateien prüfen, kürzen oder löschen
- ✅ Token-Verbrauch reduzieren
- ⏸️ Worklog-System aufsplitten → verschoben nach Phase 5

### Abgeschlossene Arbeiten [2025-01-21]

#### 1. Dateien GELÖSCHT
| Datei | Aktion | Einsparung |
|-------|--------|------------|
| PROMPT-ADDON.md | Session-Checklist → PROJECT-RULES.md, Datei gelöscht | -268 Zeilen |
| CHECKLIST.md | Checkbox-Format → VALIDATION-RULES.md, Datei gelöscht | -123 Zeilen |

#### 2. Dateien GEKÜRZT
| Datei | Vorher | Nachher | Aktion |
|-------|--------|---------|--------|
| AGENT.md | 195 | 104 | Redundante Sektionen entfernt, UNIQUE behalten |
| CLAUDE.md | 408 | 368 | Hook-Sektion gekürzt → Link zu PROJECT-RULES.md |
| WORKFLOW-MODES.md | 363 | 306 | Hook-Sektion gekürzt → Link zu PROJECT-RULES.md |

#### 3. Dateien NEU ERSTELLT
| Datei | Zeilen | Zweck |
|-------|--------|-------|
| COMMON-PITFALLS.md | 146 | Konsolidierte Troubleshooting-Referenz |

#### 4. Redundanzen ENTFERNT
| Redundanz | Vorher | Nachher |
|-----------|--------|---------|
| Hook-System Erklärung | 3x (CLAUDE, WORKFLOW-MODES, PROJECT-RULES) | 1x (PROJECT-RULES.md) |
| Common Pitfalls | 2x (ARCHITECTURE, inline) | 1x (COMMON-PITFALLS.md) + Links |
| Validation Checklist | 2x (CHECKLIST, VALIDATION-RULES) | 1x (VALIDATION-RULES.md) |

#### 5. Referenzen AKTUALISIERT
- enforcement-rules.json: PROMPT-ADDON.md und CHECKLIST.md entfernt
- README.md: Dateistruktur aktualisiert (PROJECT-RULES.md statt PROMPT-ADDON.md)
- PROJECT-RULES.md: Session-Start Checklist hinzugefügt
- CORE-WORKFLOW.md: CHECKLIST.md → VALIDATION-RULES.md

### Finale Metriken Phase 1

**Dokumentations-Dateien (11 total):**
```
CLAUDE.md                     368 Zeilen
ARCHITECTURE.md               497 Zeilen
AGENT-SETUP.md              1104 Zeilen
AGENT-FEATURE.md             436 Zeilen
WORKFLOW-MODES.md            306 Zeilen
PROJECT-RULES.md             208 Zeilen
COMMON-PITFALLS.md           146 Zeilen
.claude/rules/CODE-CONVENTIONS.md   248 Zeilen
.claude/rules/CORE-WORKFLOW.md      119 Zeilen
.claude/rules/VALIDATION-RULES.md   130 Zeilen
AGENT.md                     104 Zeilen
─────────────────────────────────────
TOTAL                       3666 Zeilen
```

**Einsparung durch Phase 1:** ~433 Zeilen (gelöschte Dateien + Kürzungen - neue Dateien)

### Erkenntnisse
- ✅ **Redundanzen entfernt** ohne Qualitätsverlust
- ✅ **Workflow-Schritte bleiben vollständig** (6-Phasen, 4-Schritte)
- ✅ **Links statt Duplikate** für Details (COMMON-PITFALLS, PROJECT-RULES)
- ⚠️ **AGENT-SETUP.md ist größte Datei** (1104 Zeilen) - enthält wichtige Workflow-Fehler, NICHT kürzen
- ⚠️ **Weitere Kürzungen** würden Qualität beeinträchtigen

---

## Phase 2 – Setup-System Erweitern – closed ✅

### Ziele
- ✅ Setup Wizard interaktiver gestalten
- ✅ Mehr spezifizierende Fragen stellen
- ✅ Setup bei komplexen Projekten in mehrere Schritte aufteilen

### Abgeschlossene Arbeiten [2026-01-21]

#### Implementierte Features
- ✅ **Session-basierter Wizard**: Setup in unabhängige Phasen aufgeteilt
- ✅ **6 Wizard-Fragen**: Scope, Qualität, i18n, Hosting, Kontext, App-Beschreibung
- ✅ **Komplexitäts-Analyse**: Automatischer Vorschlag mit User-Entscheidung
- ✅ **Multi-Phase Setup**: 5 Phasen (Wizard, API, Backend, Frontend, Validation)
- ✅ **Einfaches Setup**: Feature 0 für kleine Projekte
- ✅ **ADR-0001 Vorlage**: Wizard-Antworten in ADR-Template.md
- ✅ **Automatische Phase-Erkennung**: Hook erkennt aktive Setup-Phase

#### Geänderte Dateien
| Datei | Änderung |
|-------|----------|
| `ADR-Template.md` | ADR-0001 Vorlage für Wizard-Antworten |
| `.claude/rules/enforcement-rules.json` | setup_wizard Konfiguration |
| `.claude/hooks/user-prompt-submit.py` | Wizard-Injection, detect_setup_phase(), get_wizard_questions() |
| `.claude/commands/setup.md` | Komplett neu: Session-basierter Wizard |
| `AGENT-SETUP.md` | Session-Konzept, Wizard-Phase, Multi-Phase Doku |
| `CLAUDE.md` | Setup-Modus Beschreibung aktualisiert |

#### Neue Setup-Fragen (implementiert)
| Kategorie | Fragen |
|-----------|--------|
| Projekt-Scope | Demo/Prototyp vs. Produktiv-App |
| Qualitätsanspruch | Basic / Standard / High |
| Internationalisierung | i18n ja/nein, welche Sprachen |
| Hosting & Deployment | Lokal / Vercel / AWS / Andere |
| Einsatzkontext | Zielnutzer, Nutzung, erwartete User |
| App-Beschreibung | Features, Entities, Hauptfunktion |

#### Architektur-Entscheidungen
- **Keine neuen Dateien**: Alles in bestehende Strukturen integriert
- **ADR-Template.md**: Wizard-Antworten als ADR-0001 (nicht PROJECT-CONFIG.md)
- **Automatische Erkennung**: Kein /continue-setup nötig, Hook erkennt Phase

---

## Phase 3 – Feature-Workflow Überarbeiten – closed ✅

### Ziele
- ✅ Verpflichtendes Feature-Planning vor jeder Implementierung
- ✅ Planning immer in eigener Session
- ✅ Implementierungspläne archivieren in `.claude/plans/`

### Abgeschlossene Arbeiten [2026-01-28]

#### Tasks
- ✅ [2026-01-28] Neuen Workflow definieren: Planning-Session → Implementation-Session
- ✅ [2026-01-28] `.claude/plans/` Ordner-Struktur für Feature-Plans
- ✅ [2026-01-28] `.claude/state/` Ordner für Session-State-Tracking
- ✅ [2026-01-28] `/plan` Skill erstellt (`.claude/commands/plan.md`)
- ✅ [2026-01-28] AGENT-FEATURE.md aktualisiert (5-Schritte-Workflow)
- ✅ [2026-01-28] CORE-WORKFLOW.md erweitert (Planning-Session Sektion)
- ✅ [2026-01-28] Hooks angepasst (Planning-Mode Detection + Code-Edit-Blocking)
- ✅ [2026-01-28] Setup-Mode-Prüfung: `/plan` nur im Feature-Mode erlaubt

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `.claude/plans/.gitkeep` | **NEU** - Verzeichnis für Feature-Pläne |
| `.claude/plans/TEMPLATE.md` | **NEU** - Plan-Template |
| `.claude/state/.gitkeep` | **NEU** - State-Tracking Verzeichnis |
| `.claude/commands/plan.md` | **NEU** - `/plan` Skill |
| `.claude/rules/enforcement-rules.json` | `planning_mode` Sektion (inkl. `state_directory`), `planning_mode_code_blocked` custom_message |
| `.claude/hooks/user-prompt-submit.py` | `detect_planning_mode()` (mit Setup-Mode-Prüfung), `build_planning_mode_injection()`, `build_planning_blocked_injection()` |
| `.claude/hooks/pre-tool-use.py` | `check_planning_mode_restrictions()`, `is_planning_mode_active()` |
| `AGENT-FEATURE.md` | Session-Trennung, 5-Schritte-Workflow |
| `.claude/rules/CORE-WORKFLOW.md` | Planning-Session Workflow Sektion |

#### Implementierter Workflow

```
SESSION 1: PLANNING (Skill: /plan)
├── Feature-Anforderungen analysieren
├── Kontext lesen (CLAUDE.md, ADR-Template.md, ROADMAP.md)
├── Implementierungsplan erstellen (Format: TEMPLATE.md)
├── Plan zur User-Review vorlegen
├── Bei Feedback: überarbeiten
└── Bei Zufriedenheit: Plan in .claude/plans/<feature-name>.md speichern
    → Session beenden!

SESSION 2: IMPLEMENTATION
├── Plan aus .claude/plans/ laden
├── ROADMAP.md Phase erstellen (Tasks aus Plan)
├── Tasks abarbeiten
├── Validation durchführen
└── User-Approval einholen
```

#### Hook-Enforcement

**user-prompt-submit.py:**
- `detect_planning_mode()` erkennt `/plan` Command im Prompt
- **Setup-Mode-Prüfung**: Prüft mit `detect_mode()` ob Setup abgeschlossen ist
- Bei `/plan` im Setup-Mode: Gibt `PLANNING_BLOCKED_SETUP` zurück
- `build_planning_blocked_injection()` zeigt Warnung mit Erklärung
- Bei aktivem Planning-Mode: Erstellt `.claude/state/planning-active.txt`
- `build_planning_mode_injection()` injiziert Planning-Session-Instruktionen

**Return-Werte von `detect_planning_mode()`:**
| Wert | Bedeutung |
|------|-----------|
| `"PLANNING_MODE"` | `/plan` erkannt, Setup abgeschlossen → Planning-Session starten |
| `"PLANNING_BLOCKED_SETUP"` | `/plan` erkannt, Setup NICHT abgeschlossen → Warnung zeigen |
| `None` | Kein `/plan` Command, normaler Modus |

**pre-tool-use.py:**
- `is_planning_mode_active()` prüft ob State-Datei existiert
- `check_planning_mode_restrictions()` blockiert Code-Edits
- **Code-Edits blockiert**: Nur `.claude/plans/*.md` darf geschrieben werden
- **Custom-Message**: Erklärt Blockierung und nächste Schritte

#### Setup-Mode-Schutz

**Problem:** `/plan` darf nur benutzt werden, wenn Setup abgeschlossen ist (Feature-Mode).

**Lösung implementiert:**
```python
def detect_planning_mode(project_root, user_prompt, rules):
    if '/plan' in user_prompt.lower():
        # WICHTIG: Prüfe zuerst ob Setup abgeschlossen ist!
        mode = detect_mode(project_root, user_prompt, rules)
        if mode == "SETUP_MODE":
            return "PLANNING_BLOCKED_SETUP"  # Warnung zeigen
        # Feature-Mode → Planning erlauben
        return "PLANNING_MODE"
    ...
```

**Warnung bei `/plan` im Setup-Mode:**
```
⚠️ /plan BLOCKIERT - Setup noch nicht abgeschlossen!

Der /plan Command ist für Feature-Entwicklung NACH dem Setup gedacht.

Aktueller Status: Setup-Modus aktiv

Was zu tun ist:
1. Setup zuerst abschließen (alle Setup-Phasen durchlaufen)
2. Feature 0 oder Setup Phase 5 muss Status "closed" haben
3. Erst dann /plan für neue Features benutzen

Tipp: Nutze "/setup" wenn du das Setup fortsetzen möchtest.
```

#### Vorteile

- **Maximaler Kontext**: Planung nutzt vollen Kontext, Implementation nutzt vollen Kontext
- **Keine Token-Verschwendung**: Planungs-Kontext nicht beim Coden
- **Strukturierte Pläne**: Archiviert in `.claude/plans/` für Referenz
- **Strikte Trennung**: Hooks blockieren Code in Planning-Session
- **Setup-Schutz**: `/plan` erst nach abgeschlossenem Setup möglich

---

## Phase 4 – Architektur-Management Verbessern – closed ✅

### Ziele
- ✅ ADR-Template.md aktiv nutzen (mit "Aktueller Stack" Vorlage)
- ✅ Plan-Modus muss Architektur-Dateien vollständig lesen
- ✅ Feature-Änderungen prüfen Architektur automatisch (Hook)

### Abgeschlossene Arbeiten [2026-01-21]

#### Entscheidung: ARCHITECTURE.md eliminieren
**Begründung:**
- ARCHITECTURE.md (~500 Zeilen) war zu 60-70% redundant mit CLAUDE.md
- Hot-Swap-Konzept ist wichtig, aber nicht als separate Datei nötig
- ADR-Template.md kann "Current State" + "History" in einem abbilden

**Neue Struktur:**
- **CLAUDE.md** = Template-Regeln + Hot-Swap-Konzept (kompakt)
- **ADR-Template.md** = Aktueller Stack + Architektur-Entscheidungen

#### Tasks
- ✅ ARCHITECTURE.md gelöscht
- ✅ Hot-Swap-Konzept in CLAUDE.md integriert (Dependency-Graph, 3-Schritte-Anleitung)
- ✅ ADR-Template.md erweitert mit "Aktueller Stack" Vorlage
- ✅ Hook-Änderung: Feature-Mode referenziert ADR-Template.md automatisch
- ✅ Hook-Änderung: ADR-Keywords-Erkennung in ROADMAP.md
- ✅ Hook-Änderung: ADR-Update-Check bei Feature-Close
- ✅ enforcement-rules.json: Neue ADR-Regeln
- ✅ Alle ARCHITECTURE.md Referenzen aktualisiert (8 Dateien)

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `CLAUDE.md` | Hot-Swap-Konzept integriert, Dependency-Graph, Database-Migration |
| `ADR-Template.md` | Komplett neu: "Aktueller Stack", "Externe Services", "Key Libraries" (leere Vorlagen) |
| `ARCHITECTURE.md` | **GELÖSCHT** |
| `.claude/hooks/user-prompt-submit.py` | ADR Auto-Load im Feature-Mode, ADR-Keywords-Erkennung |
| `.claude/hooks/pre-tool-use.py` | `check_adr_on_feature_close()` Funktion |
| `.claude/rules/enforcement-rules.json` | Neue Regeln: `check_adr_on_feature_close`, `adr_update_grace_minutes`, `always_reference_adr` |
| `AGENT-FEATURE.md` | ARCHITECTURE.md → ADR-Template.md |
| `AGENT-SETUP.md` | ARCHITECTURE.md → CLAUDE.md |
| `PROJECT-RULES.md` | ARCHITECTURE.md → CLAUDE.md/ADR-Template.md |
| `WORKFLOW-MODES.md` | ARCHITECTURE.md → CLAUDE.md |
| `README.md` | ARCHITECTURE.md → CLAUDE.md |
| `.claude/commands/hotswap.md` | ARCHITECTURE.md → CLAUDE.md |
| `.claude/commands/setup.md` | ARCHITECTURE.md → CLAUDE.md |

#### Neue ADR-Template.md Struktur

```markdown
# Architekturentscheidungen (ADR)

## Aktueller Stack
| Bereich | Technologie | Begründung | ADR |
|---------|-------------|------------|-----|
| Backend | | | |
| Frontend | | | |
| Database | | | |
| Auth | | | |
| Payments | | | |

## Externe Services
| Service | Provider | Zweck | ADR |

## Key Libraries
| Package | Zweck | ADR |

## ADR Index
- [ADR-0001: ...](#adr-0001)

## ADR Template
[Template für neue ADRs]

## ADRs
*(Noch keine - wird bei App-Erstellung ausgefüllt)*
```

#### Hook-Erweiterungen

**user-prompt-submit.py:**
- Feature-Mode referenziert automatisch ADR-Template.md
- Prüft ROADMAP.md auf ADR-Keywords (database migration, package swap, etc.)
- Warnt wenn ADR-relevante Änderungen geplant sind

**pre-tool-use.py:**
- Neue `check_adr_on_feature_close()` Funktion
- Prüft bei ROADMAP.md "→ closed" ob ADR aktualisiert wurde
- Warnt wenn ADR älter als 30 Minuten und ADR-Keywords vorhanden

**enforcement-rules.json:**
```json
{
  "preToolUse": {
    "check_adr_on_feature_close": true,
    "adr_update_grace_minutes": 30,
    "adr_file": "ADR-Template.md"
  },
  "userPromptSubmit": {
    "always_reference_adr": true
  }
}
```

#### Erkenntnisse
- ✅ **Hybrid ADR funktioniert** - Current State + History in einer Datei
- ✅ **Weniger Dateien = weniger Redundanz** - ARCHITECTURE.md war 60-70% doppelt
- ✅ **Hooks sind der Schlüssel** - Automatische Erinnerung an ADR-Dokumentation
- ✅ **Leere Vorlagen** - Template bleibt neutral, Nutzer füllt bei Setup aus

---

## Phase 5 – Worklog-System Überarbeiten – closed ✅

### Ziele
- ✅ Aktive Worklog-Datei führen (kurz, relevant)
- ✅ Alte Einträge regelmäßig archivieren
- ✅ Kontext-Fenster nicht mit Historie füllen

### Abgeschlossene Arbeiten [2026-01-21]

#### Tasks
- ✅ Neue Struktur: WORKLOG.md + WORKLOG-ARCHIVED.md
- ✅ Archivierungs-Logik definieren (> 10 Einträge → archivieren)
- ✅ Hook-Änderung: Archivierungs-Trigger bei jedem User-Prompt (user-prompt-submit.py)
- ✅ AGENT-FEATURE.md: Neue Worklog-Regeln
- ✅ CORE-WORKFLOW.md: Archivierungs-Workflow
- ✅ enforcement-rules.json: worklog_archiving Konfiguration
- ✅ CLAUDE.md: WORKLOG-ARCHIVED.md in Key Documentation Files

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `.claude/hooks/user-prompt-submit.py` | Neue `archive_old_worklog_entries()` Funktion (Zeilen 74-213) |
| `.claude/rules/enforcement-rules.json` | Neue `worklog_archiving` Sektion (Zeilen 50-55) |
| `WORKLOG-ARCHIVED.md` | **NEU** - Template-Datei für archivierte Einträge |
| `CLAUDE.md` | WORKLOG-ARCHIVED.md in "Key Documentation Files" (Zeile 267) |
| `AGENT-FEATURE.md` | Archivierungs-Hinweis bei Schritt 4 (nach Zeile 196) |
| `.claude/rules/CORE-WORKFLOW.md` | Neue "WORKLOG-Archivierung" Sektion (Zeilen 75-90) |

#### Implementierte Archivierungs-Logik

**Trigger:** Bei jedem User-Prompt (via `user-prompt-submit.py` Hook)

**Algorithmus:**
1. WORKLOG.md lesen
2. "## Implemented:" Sektion extrahieren (Regex: `(## Implemented:.*?)(?=\n## Next:|\Z)`)
3. Einträge parsen (Pattern: `^### \d{4}-\d{2}-\d{2} - .+`)
4. Wenn Einträge > 10: Älteste nach WORKLOG-ARCHIVED.md verschieben
5. Template-Einträge (ohne Datum-Pattern) werden übersprungen
6. "## Next:" wird komplett ignoriert (bleibt unverändert)

**Konfiguration** (`enforcement-rules.json`):
```json
"worklog_archiving": {
  "enabled": true,
  "max_entries": 10,
  "archive_file": "WORKLOG-ARCHIVED.md",
  "trigger_on_feature_close": true
}
```

**Info-Message:** Wenn archiviert wird, erscheint in der Hook-Injection:
```
📦 X alte WORKLOG-Einträge nach WORKLOG-ARCHIVED.md archiviert
```

#### Entscheidungen
- **Nach Einträgen statt Zeilen**: Semantisch sauberer, ein Eintrag = ein Feature
- **Automatisch statt manuell**: Zero-Effort für User, passiert bei jedem Prompt
- **Vollständige Einträge**: Kein Informationsverlust im Archiv
- **"## Next:" ignorieren**: Zukünftige Planung ist immer relevant

---

## Phase 6 – Session- & Kontext-Trennung – closed ✅

> **Hinweis:** Die Kernziele dieser Phase wurden bereits in **Phase 3** implementiert!

### Ziele
- ✅ Planning vs. Implementation klar trennen → **Phase 3: /plan Skill**
- ✅ Beide Sessions haben frisches Kontextfenster → **Phase 3: Session-Trennung**
- ✅ Bessere Token-Nutzung → **Phase 3: State-Tracking**

### Tasks (größtenteils durch Phase 3 erledigt)
- ✅ [Phase 3] Session-Typen definieren (Planning vs. Implementation)
- ✅ [Phase 3] Handover-Mechanismus zwischen Sessions (`.claude/plans/*.md`)
- ✅ [Phase 3] Neuer "plan" Skill für Planning-Session
- ❌ Neuer "implement" Skill → **Nicht nötig** (Plan wird automatisch erkannt)
- [ ] WORKFLOW-MODES.md: Session-Trennung dokumentieren (optional)

### Session-Typen (implementiert in Phase 3)
| Session | Zweck | Liest | Schreibt |
|---------|-------|-------|----------|
| Planning | Feature-Plan erstellen | CLAUDE.md, ADR-Template.md, ROADMAP.md | .claude/plans/*.md |
| Implementation | Code schreiben | .claude/plans/*.md, ROADMAP.md | Source-Code, ROADMAP.md, WORKLOG.md, ADR-Template.md |

---

## Phase 7 – Handover-System – closed ✅

### Ziele
- ✅ Vollautomatischen Handover-Command implementieren
- ✅ ALLE Template-spezifischen Dateien endgültig löschen (keine Spuren!)
- ✅ README.md automatisch als Projekt-README neu generieren
- ✅ Nach Ausführung sofort übergabefertig – keine manuellen Schritte nötig

### Abgeschlossene Arbeiten [2026-01-28]

#### Tasks
- ✅ [2026-01-28] `/handover` Skill erstellt (`.claude/commands/handover.md`)
- ✅ [2026-01-28] `scripts/handover.sh` Cleanup-Script erstellt
- ✅ [2026-01-28] `pnpm handover` Command in package.json
- ✅ [2026-01-28] Zu löschende Dateien vollständig definiert (25+ Elemente)
- ✅ [2026-01-28] ADR-Template.md, ROADMAP.md, WORKLOG.md, WORKLOG-ARCHIVED.md zur Löschliste hinzugefügt
- ✅ [2026-01-28] Automatische README.md-Generierung implementiert
- ✅ [2026-01-28] `setup` Script aus package.json-Bereinigung hinzugefügt (referenziert .env.example)

#### Geänderte/Neue Dateien

| Datei | Änderung |
|-------|----------|
| `scripts/handover.sh` | **NEU** - Vollautomatisches Cleanup-Script mit README-Generierung |
| `.claude/commands/handover.md` | **NEU** - `/handover` Skill-Dokumentation |
| `package.json` | `handover` Script hinzugefügt |
| `CLAUDE.md` | Handover-Sektion dokumentiert |

---

### Der Handover-Command im Detail

#### Konzept

Nach Abschluss der App-Entwicklung enthält das Projekt zahlreiche Template-spezifische Dateien (KI-Workflow-Docs, Hook-System, Validation-Scripts, MCP-Config etc.). Der Handover-Command entfernt **ALLES davon** in einem einzigen Schritt. Nach Ausführung bleibt **nur die entwickelte App** mit Basis-Konfiguration übrig – sofort übergabefertig.

#### Aufruf

```bash
# Interaktiv mit Bestätigung (empfohlen)
pnpm handover

# Ohne Bestätigung (CI/CD, Automatisierung)
pnpm handover --force

# Direkt
bash scripts/handover.sh [--force]
```

#### Ausführungsschritte (6 Schritte, vollautomatisch)

Das Script führt folgende Schritte in Reihenfolge aus:

**Schritt 1 – Template-Dateien löschen (13 Dateien)**

Alle Root-Level Template-Dateien werden mit `rm -f` entfernt:

| # | Datei | Beschreibung |
|---|-------|--------------|
| 1 | `CLAUDE.md` | KI-Instruktionen für Template-Workflow |
| 2 | `AGENT.md` | KI-Router (Setup vs Feature Mode) |
| 3 | `AGENT-SETUP.md` | 6-Phasen Setup-Wizard Anleitung |
| 4 | `AGENT-FEATURE.md` | Feature-Workflow Anleitung |
| 5 | `PROJECT-RULES.md` | Template-Regel-Index |
| 6 | `WORKFLOW-MODES.md` | Setup/Feature Modi Dokumentation |
| 7 | `COMMON-PITFALLS.md` | Template-spezifisches Troubleshooting |
| 8 | `ADR-Template.md` | Template ADR-Vorlage mit Beispielen |
| 9 | `ROADMAP.md` | Template-Roadmap mit Beispiel-Features |
| 10 | `WORKLOG.md` | Template-Entwicklungs-History |
| 11 | `WORKLOG-ARCHIVED.md` | Template-Archiv |
| 12 | `.mcp.json` | Chrome MCP Konfiguration für KI-Entwicklung |
| 13 | `.env.example` | Template-Beispiel-Env (enthält KI-Notizen) |

**Schritt 2 – `.claude/` Verzeichnis löschen**

Komplettes Verzeichnis mit `rm -rf`:
- `hooks/` – Python-Hooks (user-prompt-submit.py, pre-tool-use.py)
- `commands/` – Skill-Definitionen (setup.md, plan.md, handover.md, hotswap.md)
- `rules/` – Regelwerk (CORE-WORKFLOW.md, CODE-CONVENTIONS.md, VALIDATION-RULES.md, enforcement-rules.json)
- `plans/` – Feature-Pläne
- `state/` – Session-State-Dateien
- `validation/` – Screenshot-Ordner für Chrome MCP

**Schritt 3 – `Template rework/` Verzeichnis löschen**

Meta-Dokumentation des Templates selbst (`template-rework.md`).

**Schritt 4 – `package.json` bereinigen**

Via `jq` werden 3 Template-Scripts entfernt:
```json
{
  "scripts": {
    "setup": "...",     // ← ENTFERNT (referenziert .env.example)
    "validate": "...",  // ← ENTFERNT (referenziert scripts/validate-app.sh)
    "handover": "..."   // ← ENTFERNT (referenziert scripts/handover.sh)
  }
}
```

Verbleibende Scripts (`dev`, `build`, `test`, `typecheck`) bleiben erhalten.

Falls `jq` nicht installiert ist: Warnung mit Hinweis auf manuelle Bereinigung.

**Schritt 5 – README.md automatisch neu generieren**

Die Template-README wird **komplett ersetzt** durch eine saubere Projekt-README mit:
- **Projekt-Titel** (generisch "Projekt")
- **Installation** (`pnpm install`, `pnpm dev`)
- **Entwicklung** (Befehle für alle Services + Einzelne Services)
- **Architektur** (packages/ Verzeichnisbaum)
- **Umgebungsvariablen** (vollständige `.env.local` Vorlage mit Ports, Backend, Frontend, Portal)
- **Lizenz** (MIT)

Die README enthält **keinerlei Hinweise** auf das Template, KI-Workflow, Hot-Swap oder andere Template-Konzepte.

**Schritt 6 – `scripts/` Verzeichnis löschen (als letztes!)**

Wird als letzter Schritt ausgeführt, da das Script selbst in diesem Verzeichnis liegt.
Enthält: `handover.sh`, `validate-app.sh`

#### Vollständige Übersicht: Was wird gelöscht?

| Kategorie | Anzahl | Details |
|-----------|--------|---------|
| Template-Dokumentation | 11 Dateien | CLAUDE.md, AGENT.md, AGENT-SETUP.md, AGENT-FEATURE.md, PROJECT-RULES.md, WORKFLOW-MODES.md, COMMON-PITFALLS.md, ADR-Template.md, ROADMAP.md, WORKLOG.md, WORKLOG-ARCHIVED.md |
| Konfigurationsdateien | 2 Dateien | .mcp.json, .env.example |
| Verzeichnisse | 3 Stück | .claude/ (Hooks, Commands, Rules, Plans, State, Validation), scripts/ (validate-app.sh, handover.sh), Template rework/ (template-rework.md) |
| package.json Scripts | 3 Scripts | setup, validate, handover |
| README.md | Ersetzt | Template-README → Projekt-README (automatisch generiert) |
| **Gesamt** | **25+ Elemente** | |

#### Was bleibt nach Handover erhalten?

| Kategorie | Dateien |
|-----------|---------|
| App-Code | `packages/` – Der gesamte entwickelte App-Code bleibt **unverändert** |
| Basis-Konfiguration | `package.json` (bereinigt), `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `LICENSE` |
| Dokumentation | `README.md` (automatisch als Projekt-README neu generiert) |
| Repository | `.git/` – Vollständige Git-History bleibt erhalten |
| Environment | `.env.local` – Echte Umgebungsvariablen (falls vorhanden) |

**Wichtig:** Es gibt **keine manuellen Nacharbeiten**. Nach `pnpm handover` ist das Projekt sofort übergabefertig.

#### Rollback

Falls der Handover rückgängig gemacht werden muss (deshalb vorher immer committen!):

```bash
# Komplett zurücksetzen
git checkout -- .
git clean -fd

# Oder nur bestimmte Dateien wiederherstellen
git checkout HEAD -- CLAUDE.md AGENT.md .claude/ scripts/
```

#### UI-Feedback

Das Script gibt während der Ausführung farbiges Feedback:
- **Gelb**: Vorschau der zu löschenden Dateien und Verzeichnisse
- **Grün**: Was erhalten bleibt
- **Rot**: Warnung vor irreversibler Aktion (bei interaktivem Modus)
- **Blau**: Fortschritt und Abschluss-Meldung
- Jede gelöschte Datei wird mit `✓` bestätigt

#### Voraussetzungen vor Handover

1. App ist vollständig entwickelt und getestet
2. User hat explizit bestätigt: "Bereit für Handover"
3. Git-Status ist sauber (alle Änderungen committed – für Rollback!)
4. `.env.local` existiert mit echten Werten (da `.env.example` gelöscht wird)

---

## Implementierungs-Reihenfolge

1. ~~**Phase 1**~~ - ✅ Aufräumen & Token-Optimierung - **ABGESCHLOSSEN**
2. ~~**Phase 5**~~ - ✅ Worklog-System überarbeiten (Archivierung) - **ABGESCHLOSSEN**
3. ~~**Phase 4**~~ - ✅ Architektur-Management - **ABGESCHLOSSEN**
4. ~~**Phase 2**~~ - ✅ Setup-System erweitern - **ABGESCHLOSSEN**
5. ~~**Phase 3**~~ - ✅ Feature-Workflow überarbeiten - **ABGESCHLOSSEN**
6. ~~**Phase 6**~~ - ✅ Session-Trennung - **ABGESCHLOSSEN** (durch Phase 3)
7. ~~**Phase 7**~~ - ✅ Handover-System - **ABGESCHLOSSEN**

---

## Phase 8 – Chrome MCP Validation – closed ✅

### Ziele
- ✅ Chrome MCP für automatisierte UI-Validierung nutzen
- ✅ MCP-Konfiguration ins Template integrieren
- ✅ Validation-Workflow erweitern: Claude testet zuerst selbst

### Abgeschlossene Arbeiten [2026-01-21]

#### Tasks
- ✅ [2026-01-21] MCP JSON-Datei erstellt (`.mcp.json` im Template-Root)
- ✅ [2026-01-21] Chrome DevTools MCP-Server Konfiguration (`chrome-devtools-mcp@latest`)
- ✅ [2026-01-21] VALIDATION-RULES.md um Chrome MCP Sektion erweitert
- ✅ [2026-01-21] AGENT-SETUP.md: Phase 6 mit Schritt 5.5 erweitert
- ✅ [2026-01-21] AGENT-FEATURE.md: Schritt 3 mit Chrome MCP erweitert
- ✅ [2026-01-21] enforcement-rules.json: chrome_mcp_validation Config
- ✅ [2026-01-21] user-prompt-submit.py: suggest_chrome_mcp_validation() Funktion
- ✅ [2026-01-21] CLAUDE.md: Chrome MCP Dokumentation
- ✅ [2026-01-21] .claude/validation/.gitkeep: Screenshot-Ordner
- ✅ [2026-01-21] Chrome MCP in Validation-Checklisten der Hooks integriert

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `.mcp.json` | **NEU** - MCP Server Config (`chrome-devtools-mcp@latest`) |
| `.claude/validation/.gitkeep` | **NEU** - Screenshot-Ordner |
| `.claude/rules/VALIDATION-RULES.md` | Chrome MCP UI-Validation Sektion |
| `AGENT-SETUP.md` | Schritt 5.5 Chrome MCP UI-Test |
| `AGENT-FEATURE.md` | Chrome MCP Validation Sektion |
| `.claude/rules/enforcement-rules.json` | chrome_mcp_validation Config |
| `.claude/hooks/user-prompt-submit.py` | suggest_chrome_mcp_validation() + Checklist-Eintrag |
| `.claude/hooks/pre-tool-use.py` | Chrome MCP in Validation-Checklisten (2x) |
| `CLAUDE.md` | Chrome MCP Dokumentation |

### Neuer Validation-Workflow

```
Validation-Phase
├── 1. Build & TypeCheck ✅
├── 2. Server-Start prüfen ✅
├── 3. Datenbank-Test ✅
├── 4. Health-Check ✅
├── 5. 🆕 Chrome MCP UI-Validation (wenn verfügbar)
│   ├── Seite laden (navigate_page, take_snapshot)
│   ├── Console-Errors prüfen (list_console_messages)
│   ├── Network-Requests prüfen (list_network_requests)
│   ├── CRUD-Flow durchspielen (click, fill)
│   └── Bei Fehlern: Screenshot + Fix + Retry
│
└── 6. User-Test (NUR wenn MCP-Tests erfolgreich oder MCP nicht verfügbar)
```

### MCP-Konfiguration (Final)

**Datei: `.mcp.json` (im Template-Root)**
```json
{
  "mcpServers": {
    "chrome-devtools": {
      "type": "stdio",
      "command": "npx",
      "args": ["chrome-devtools-mcp@latest"],
      "env": {}
    }
  }
}
```

### Auto-Aktivierung

- `.mcp.json` im Projekt-Root wird von Claude Code automatisch erkannt
- Beim ersten Öffnen fragt Claude Code ob MCP aktiviert werden soll → "Yes" klicken
- Danach startet MCP automatisch bei jedem Projekt-Öffnen
- User muss nur Chrome Browser offen haben

### Vorteile
- **Früherkennung**: Claude findet UI-Fehler selbst, bevor User testet
- **Weniger Ping-Pong**: User bekommt bereits getestete Features
- **Dokumentierte Tests**: Screenshots und Logs bei Problemen
- **Konsistenz**: Gleiche Test-Schritte bei jedem Feature

### Fallback
Falls MCP nicht verfügbar → Manueller User-Test (bisheriger Workflow)

---

## Implementierungs-Reihenfolge (aktualisiert)

1. ~~**Phase 1**~~ - ✅ Aufräumen & Token-Optimierung - **ABGESCHLOSSEN**
2. ~~**Phase 5**~~ - ✅ Worklog-System überarbeiten (Archivierung) - **ABGESCHLOSSEN**
3. ~~**Phase 4**~~ - ✅ Architektur-Management - **ABGESCHLOSSEN**
4. ~~**Phase 8**~~ - ✅ Chrome MCP Validation - **ABGESCHLOSSEN**
5. ~~**Phase 2**~~ - ✅ Setup-System erweitern - **ABGESCHLOSSEN**
6. ~~**Phase 3**~~ - ✅ Feature-Workflow überarbeiten (inkl. Session-Trennung) - **ABGESCHLOSSEN**
7. ~~**Phase 6**~~ - ✅ Session-Trennung - **ABGESCHLOSSEN** (durch Phase 3)
8. ~~**Phase 7**~~ - ✅ Handover-System - **ABGESCHLOSSEN**
9. ~~**Phase 9**~~ - ✅ WORKLOG Template-Bereinigung - **ABGESCHLOSSEN**

---

## Phase 9 – WORKLOG Template-Bereinigung – closed ✅

### Ziele
- ✅ WORKLOG.md von Template-Entwicklungs-History bereinigen
- ✅ Template-Einträge durch Struktur-Vorlagen ersetzen
- ✅ Hook-Code von obsoleter "Früher"-Logik befreien

### Abgeschlossene Arbeiten [2026-02-05]

#### Problem
Die WORKLOG.md enthielt bei Template-Nutzung irrelevante Entwicklungsschritte:
- Template-Entwicklung (Hook-System, Modus-System, etc.)
- Älteres Projekt ("@enercept/" Packages, Cognito, etc.)
- "### Früher" Sektion mit unstrukturierten Alt-Einträgen

Dies ist für neue Projekte auf Basis des Templates komplett irrelevant.

#### Tasks
- ✅ [2026-02-05] WORKLOG.md komplett bereinigt
- ✅ [2026-02-05] Template-Einträge mit Platzhaltern erstellt (KI erkennt Struktur)
- ✅ [2026-02-05] "Früher"-Logik aus user-prompt-submit.py entfernt
- ✅ [2026-02-05] Dokumentation in template-rework.md aktualisiert

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `WORKLOG.md` | Komplett bereinigt: Nur noch Template-Einträge mit Platzhaltern |
| `.claude/hooks/user-prompt-submit.py` | "Früher"-Logik entfernt (5 Stellen) |
| `Template rework/template-rework.md` | Phase 5 Algorithmus korrigiert, Phase 9 dokumentiert |

#### Neue WORKLOG.md Struktur

```markdown
# Worklog

## Implemented:

<!--
STRUKTUR-VORLAGE: Neue Einträge folgen diesem Format.
Nach Feature-Abschluss hier dokumentieren (max. 10 Einträge, ältere → WORKLOG-ARCHIVED.md)
-->

### YYYY-MM-DD - [Feature-Name]
- **Was wurde gebaut**: [Kurze Beschreibung der Funktionalität]
- **Technische Änderungen**:
  - [Package/Datei]: [Was wurde geändert/hinzugefügt]
  - Neue Dependencies: [falls vorhanden]
- **Architektur-Entscheidungen**: [Verweis auf ADR-XXXX falls relevant, sonst "Keine"]

---

## Next:

<!-- Geplante Features/Verbesserungen (optional, wird durch ROADMAP.md ersetzt) -->
- [Nächstes geplantes Feature]
```

#### Hook-Bereinigung (user-prompt-submit.py)

Entfernte Code-Stellen:
1. **Zeile 81** (Kommentar): `"### Früher" wird übersprungen` → `Template-Einträge werden übersprungen`
2. **Zeilen 137-143**: Code der bei "### Früher" stoppt → Vereinfacht
3. **Zeilen 158-160**: `frueher_match` Regex-Suche → Entfernt
4. **Zeilen 203-204**: `frueher_section` Wiedereinführung → Entfernt

#### WORKLOG-Enforcement bei Feature-Close (NEU!)

**Problem:** KI vergisst oft WORKLOG.md zu aktualisieren (Context Rot, MD-Anweisungen werden ignoriert)

**Lösung:** Echter Enforcement-Mechanismus im `pre-tool-use.py` Hook:

```python
def check_worklog_update_on_feature_close(tool_input, project_root, rules):
    """
    BLOCKING: Feature kann NICHT geschlossen werden ohne WORKLOG-Eintrag!
    """
    # Bei ROADMAP.md Edit mit "closed":
    # → Prüfe ob WORKLOG.md in den letzten 30 Minuten aktualisiert wurde
    # → Wenn nicht: BLOCKIERE mit Fehlermeldung
```

**Ablauf:**
1. KI versucht ROADMAP.md auf "closed" zu setzen
2. Hook prüft WORKLOG.md Timestamp
3. Wenn > 30 Min alt → **BLOCKIERT** mit klarer Anweisung
4. KI MUSS erst WORKLOG.md aktualisieren
5. Dann kann sie ROADMAP.md schließen

**Konfiguration** (`enforcement-rules.json`):
```json
{
  "preToolUse": {
    "worklog_update_grace_minutes": 30,
    "require_worklog_before_close": true
  }
}
```

**Geänderte Dateien:**
| Datei | Änderung |
|-------|----------|
| `.claude/hooks/pre-tool-use.py` | `check_worklog_update_on_feature_close()` Funktion + REGEL 0d |
| `.claude/rules/enforcement-rules.json` | `worklog_update_grace_minutes`, `require_worklog_before_close` |

#### Vorteile
- **Sauberer Start**: Neue Projekte haben leere WORKLOG ohne fremde Historie
- **Strukturerkennung**: KI erkennt Eintrags-Format durch Template-Beispiele
- **Wartbarer Code**: Hook-Code ohne obsolete "Früher"-Sonderlogik
- **Echter Enforcement**: KI wird BLOCKIERT wenn WORKLOG nicht aktualisiert (kein Context Rot!)

---

## Phase 10 – Setup-Workflow Verbesserungen – closed ✅

### Ziele
- ✅ Session-Erkennung nach Wizard verbessern (sofort erkennen wenn Phasen existieren)
- ✅ End-of-Phase Reminders prominenter gestalten (werden in späteren Phasen nicht vergessen)
- ✅ Klarere "Wizard abgeschlossen" Meldung in neuen Sessions

### Hintergrund

**Probleme aus Testergebnissen:**
1. **Session-Erkennung nach Wizard ungenau**: Neue Sessions erkannten nicht sofort, dass der Wizard bereits durch ist wenn Setup-Phasen existieren. Die KI fing sich selbst, aber es sollte sofort klar sein.
2. **End-of-Phase Reminders werden schwächer**: In späteren Phasen (besonders Phase 5) wurde erstmals vergessen, auf Session-Ende hinzuweisen. Die Reminder waren nur 2 Zeilen am Ende und wurden von der Validation-Box überschattet.
3. **Setup-Abschluss funktioniert gut** ✅ (User-Approval wird abgewartet)

### Abgeschlossene Arbeiten [2026-02-05]

#### Tasks
- ✅ [2026-02-05] `detect_setup_phase()` verbessert: Prüft ALLE closed Phasen (5→1), nicht nur Phase 1
- ✅ [2026-02-05] PENDING Phase Injection: Zeigt "✅ Wizard abgeschlossen!" oder "✅ Phase X abgeschlossen!"
- ✅ [2026-02-05] Aktive Phase Injection: Prominente Session-End Box mit expliziten Schritten
- ✅ [2026-02-05] Validation-Block: Session-End Reminder am Ende hinzugefügt
- ✅ [2026-02-05] Alle Tests bestanden (Python Syntax, 10/10 Phase-Erkennungs-Szenarien)

#### Geänderte Dateien

| Datei | Änderung |
|-------|----------|
| `.claude/hooks/user-prompt-submit.py` | 4 Code-Bereiche geändert (siehe unten) |

#### Code-Änderungen im Detail

**1. `detect_setup_phase()` (Zeilen 309-365) – Verbesserte Phase-Erkennung**

Vorher: Nur "Setup Phase 1 closed" wurde geprüft, dann nach Phase 2-5 open gesucht.

Nachher: Prüft ALLE closed Phasen von 5→1 (höchste zuerst), findet korrekt nächste pending Phase.

```python
# NEU: Finde höchste closed Phase und nächste pending Phase
highest_closed = 0
for i in range(5, 0, -1):  # 5 -> 1 (von hinten nach vorne)
    if re.search(rf'Setup Phase {i}.*?closed', content, re.IGNORECASE):
        highest_closed = i
        break

if highest_closed > 0:
    next_phase = highest_closed + 1
    if next_phase <= 5:
        if re.search(rf'Setup Phase {next_phase}', content, re.IGNORECASE):
            return f"SETUP_PHASE_{next_phase}_PENDING"
```

**2. PENDING Phase Injection (Zeilen 662-688) – Klarere "Wizard abgeschlossen" Meldung**

Vorher: Nur "Setup Phase X ist bereit zum Starten."

Nachher: Zeigt explizit was abgeschlossen wurde + prominente Session-Box.

```python
if prev_phase == 0:
    prev_info = "✅ Wizard abgeschlossen! ADR-0001 & ROADMAP.md erstellt."
else:
    prev_info = f"✅ Setup Phase {prev_phase} abgeschlossen!"

lines.extend([
    f"📋 SETUP-MODUS AKTIV (Phase {phase_num} bereit)",
    "",
    prev_info,
    "",
    f"🚀 JETZT: Setup Phase {phase_num} starten",
    ...
    "╔══════════════════════════════════════════════════════════════════════╗",
    f"║  ⚠️ DIESE SESSION IST NUR FÜR PHASE {phase_num}!                   ║",
    "║     Nach Abschluss → neue Session für nächste Phase                 ║",
    "╚══════════════════════════════════════════════════════════════════════╝",
])
```

**3. Aktive Phase Injection (Zeilen 690-714) – Prominente Session-End Box**

Vorher: Nur 2 Zeilen am Ende: "⚠️ Diese Session ist NUR für diese Phase!"

Nachher: Visuelle Box mit expliziten Schritten.

```python
lines.extend([
    ...
    "╔══════════════════════════════════════════════════════════════════════╗",
    "║  📤 SESSION-ENDE NACH PHASE-ABSCHLUSS                                ║",
    "╠══════════════════════════════════════════════════════════════════════╣",
    "║  Diese Session ist NUR für diese Phase!                              ║",
    "║                                                                      ║",
    "║  Nach Abschluss MUSST du:                                            ║",
    f"║  1. User informieren: \"{phase_info} abgeschlossen\"                  ║",
    f"║  2. Explizit sagen: \"Starte neue Session für {next_phase_hint}\"     ║",
    "║  3. Session beenden (keine weiteren Aktionen)                        ║",
    "╚══════════════════════════════════════════════════════════════════════╝",
])
```

**4. Validation-Block (nach Zeile 645) – Session-End Reminder**

NEU: Am Ende des Validation-Blocks zusätzliche Erinnerung.

```python
lines.extend([
    "╔══════════════════════════════════════════════════════════════════════╗",
    "║  📤 NACH USER-APPROVAL: SESSION BEENDEN!                             ║",
    "╠══════════════════════════════════════════════════════════════════════╣",
    "║  Wenn User zufrieden:                                                ║",
    "║  1. Phase als 'closed' markieren                                     ║",
    "║  2. WORKLOG.md aktualisieren                                         ║",
    "║  3. User sagen: \"Starte neue Session für nächste Phase\"             ║",
    "║  4. Session beenden (KEINE weiteren Aktionen!)                       ║",
    "╚══════════════════════════════════════════════════════════════════════╝",
])
```

#### Tests

**Python Syntax:** ✅ Valide

**Phase-Erkennungs-Tests (10/10):**
| Szenario | Erwartetes Ergebnis | ✅ |
|----------|---------------------|---|
| Keine ROADMAP | WIZARD | ✅ |
| Phase 1 in-progress | SETUP_PHASE_1 | ✅ |
| Phase 2 in-progress | SETUP_PHASE_2 | ✅ |
| Phase 1 closed, Phase 2 open | SETUP_PHASE_2_PENDING | ✅ |
| Phase 2 closed, Phase 3 open | SETUP_PHASE_3_PENDING | ✅ |
| Phase 3 closed, Phase 4 open | SETUP_PHASE_4_PENDING | ✅ |
| Phase 4 closed, Phase 5 open | SETUP_PHASE_5_PENDING | ✅ |
| Phase 5 closed | SETUP_COMPLETE | ✅ |
| Feature 0 in-progress | FEATURE_0 | ✅ |
| Feature 0 closed | SETUP_COMPLETE | ✅ |

#### Vorteile

- **Sofortige Klarheit**: Neue Sessions nach Wizard zeigen sofort "✅ Wizard abgeschlossen!"
- **Keine vergessenen Reminders**: Prominente visuelle Boxen statt versteckte 2-Zeilen-Hinweise
- **Explizite Schritte**: KI weiß genau was sie nach Phase-Abschluss tun muss
- **Robuste Erkennung**: Funktioniert für alle Phasen-Übergänge (nicht nur 1→2)

---

## 🎉 Template Rework KOMPLETT!

Alle 10 Phasen wurden erfolgreich implementiert. Das Template ist jetzt vollständig mit:
- Token-optimierter Dokumentation
- Session-basiertem Setup-Wizard
- Planning/Implementation Session-Trennung
- Automatischer WORKLOG-Archivierung
- Chrome MCP UI-Validation
- Handover-System für saubere Projekt-Übergabe
- Bereinigte WORKLOG-Vorlage für neue Projekte
- Verbesserte Setup-Session-Erkennung und Reminders

---

## Implementierungs-Reihenfolge (final)

1. ~~**Phase 1**~~ - ✅ Aufräumen & Token-Optimierung
2. ~~**Phase 5**~~ - ✅ Worklog-System überarbeiten (Archivierung)
3. ~~**Phase 4**~~ - ✅ Architektur-Management
4. ~~**Phase 8**~~ - ✅ Chrome MCP Validation
5. ~~**Phase 2**~~ - ✅ Setup-System erweitern
6. ~~**Phase 3**~~ - ✅ Feature-Workflow überarbeiten (inkl. Session-Trennung)
7. ~~**Phase 6**~~ - ✅ Session-Trennung (durch Phase 3)
8. ~~**Phase 7**~~ - ✅ Handover-System
9. ~~**Phase 9**~~ - ✅ WORKLOG Template-Bereinigung
10. ~~**Phase 10**~~ - ✅ Setup-Workflow Verbesserungen

---

## Verification (nach jeder Phase)

- [x] Hook-System getestet (Mode-Detection, Blocking)
- [x] Dokumentation konsistent
- [ ] Keine toten Links in .md Dateien
- [ ] Token-Verbrauch gemessen (vorher/nachher)
