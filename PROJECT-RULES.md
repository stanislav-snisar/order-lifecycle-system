# Projekt-Regeln (Index)

Dieses Projekt nutzt **Hook-basierte Regelwerk-Enforcement** um sicherzustellen, dass:

1. ✅ **Feature-basiert gearbeitet wird** (testbare Pakete)
2. ✅ **ROADMAP.md + WORKLOG.md immer aktuell sind**
3. ✅ **Code-Conventions eingehalten werden**
4. ✅ **Validierung vor "Feature fertig" durchgeführt wird**

---

## 🔧 Workflow-Modi

Dieses Projekt unterstützt **zwei verschiedene Modi** für unterschiedliche Entwicklungsszenarien:

### Setup-Modus (initiale App-Erstellung)
- **Wann:** Neue App von Grund auf, via `/setup` Command
- **Workflow:** 6 Phasen bis zur Validation (MANDATORY)
- **Dokumentation:** [AGENT-SETUP.md](AGENT-SETUP.md)
- **Details:** Siehe [WORKFLOW-MODES.md](WORKFLOW-MODES.md)

### Feature-Modus (strukturierte Weiterentwicklung)
- **Wann:** Nach Setup (ROADMAP.md mit Feature 0 closed)
- **Workflow:** Feature planen → implementieren → validieren → abschließen
- **Dokumentation:** [AGENT-FEATURE.md](AGENT-FEATURE.md)
- **Details:** Siehe [WORKFLOW-MODES.md](WORKFLOW-MODES.md)

**Modus-Erkennung:** Automatisch durch Hook-System (siehe unten)

---

## 📚 Regel-Kategorien

### 1. [Core Workflow](.claude/rules/CORE-WORKFLOW.md)
**Inhalt**:
- Feature-basiertes Arbeiten
- ROADMAP.md Pflicht (wann + wie aktualisieren)
- WORKLOG.md Pflicht (nach Feature-Abschluss)
- ADR-Template.md Pflicht (bei Architektur-Entscheidungen)
- Validation-Workflow (VALIDATION-RULES.md)

**Wann lesen**: Bei jedem Feature-Start (Feature-Modus), bei Unsicherheit über Workflow

---

### 2. [Validation Rules](.claude/rules/VALIDATION-RULES.md)
**Inhalt**:
- Build & Compilation (pnpm build, typecheck)
- Database-Tests (test:init)
- Server-Start Validierung
- Frontend-Start Validierung
- Functional Tests (manuell)
- Dokumentations-Pflicht

**Wann lesen**: Vor "Feature abschließen", bei Build-Fehlern

---

### 3. [Code Conventions](.claude/rules/CODE-CONVENTIONS.md)
**Inhalt**:
- ES Module Patterns (KEIN require.main!)
- File System Operations (mkdir recursive!)
- Database Path Configuration (__dirname statt process.cwd())
- Port-Konfiguration (FESTE Ports!)
- Naming Conventions
- TypeScript Patterns
- Testing Conventions
- Package-Struktur
- Git Conventions

**Wann lesen**: Vor Code-Implementierung, bei TypeScript-Fehlern

---

## 🤖 Automatische Enforcement (Hooks)

Dieses Projekt nutzt **Claude Code Hooks** für automatische Regelprüfung:

### UserPromptSubmit Hook
- **Datei**: [.claude/hooks/user-prompt-submit.py](.claude/hooks/user-prompt-submit.py)
- **Wann**: Vor jedem User-Prompt (automatisch)
- **Was**: Erkennt Modus (Setup vs. Feature) und injiziert passenden Kontext
- **Modus-Erkennung**:
  - `/setup` Command oder Keywords? → Setup-Modus
  - ROADMAP.md mit Feature 0 closed? → Feature-Modus
  - Sonst → Setup-Modus
- **Setup-Modus Injection**:
  - AGENT-SETUP.md Referenz
  - Hinweis auf 6-Phasen-Workflow
  - Validation als MANDATORY GATE
- **Feature-Modus Injection**:
  - AGENT-FEATURE.md Referenz
  - ROADMAP.md Status-Check
  - WORKLOG.md Aktualitäts-Check
  - Hinweis auf Feature-Workflow

### PreToolUse Hook
- **Datei**: [.claude/hooks/pre-tool-use.py](.claude/hooks/pre-tool-use.py)
- **Wann**: Vor jedem Edit/Write von KI (automatisch)
- **Was**: Validiert Regel-Einhaltung
- **Prüfungen**:
  - Code-Änderung ohne aktiven ROADMAP Task? → **Block**
  - Architektur-Änderung ohne ADR? → **Block**
  - Feature abschließen ohne WORKLOG Update? → **Block**

### Konfiguration
- **Datei**: [.claude/rules/enforcement-rules.json](.claude/rules/enforcement-rules.json)
- **Inhalt**: Thresholds, Keywords, Aktivierung/Deaktivierung

---

## 📖 Weitere Dokumentation

### Statische Orientierung (nicht pflegen!)
- [CLAUDE.md](CLAUDE.md) - Template-Übersicht & Hot-Swap-System
- [AGENT.md](AGENT.md) - KI-Instruktionen
- [README.md](README.md) - Projekt-Übersicht
- [packages/*/README.md](packages/) - Package-Spezifikationen

### Dynamische Pflege (kontinuierlich aktualisieren!)
- [ROADMAP.md](ROADMAP.md) - Phasen & Features
- [WORKLOG.md](WORKLOG.md) - Entwicklungs-Historie
- [ADR-Template.md](ADR-Template.md) - Architektur-Entscheidungen

### Validierung
- [VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md) - Pre-Delivery Checklist

---

## 🚀 Quick Start für KI-Agenten

### Schritt 1: Erkenne Modus
1. ✅ **[AGENT.md](AGENT.md)** - Router lesen (Setup vs. Feature?)
2. ✅ Hook-System erkennt Modus automatisch (siehe unten)

### Schritt 2: Lese passende Dokumentation

#### Wenn Setup-Modus:
1. ✅ **[AGENT-SETUP.md](AGENT-SETUP.md)** - 6-Phasen-Workflow
2. ✅ **[CLAUDE.md](CLAUDE.md)** - Template-Übersicht & Hot-Swap-System
3. ✅ **packages/*/README.md** - Package-Spezifikationen

#### Wenn Feature-Modus:
1. ✅ **[AGENT-FEATURE.md](AGENT-FEATURE.md)** - Feature-Workflow
2. ✅ **PROJECT-RULES.md** (diese Datei) - Regelwerk-Index
3. ✅ **[ROADMAP.md](ROADMAP.md)** - Aktuelle Phase?
4. ✅ **[WORKLOG.md](WORKLOG.md)** - Was wurde bereits gemacht?
5. ✅ **[CORE-WORKFLOW.md](.claude/rules/CORE-WORKFLOW.md)** - Detaillierter Workflow
6. ✅ **[CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md)** - Code-Patterns

### Vor "fertig" (beide Modi):
1. ✅ **[VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md)** - Alle Checks
2. ✅ **[VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md)** - Punkt für Punkt

---

## 🎯 Warum Hooks?

### Problem ohne Hooks
- ❌ KI vergisst manchmal Regeln zu befolgen
- ❌ ROADMAP.md wird nicht aktualisiert
- ❌ WORKLOG.md wird vergessen
- ❌ Code-Änderungen ohne aktiven Task

### Lösung mit Hooks
- ✅ **UserPromptSubmit**: Regeln werden automatisch in jeden Prompt injiziert
- ✅ **PreToolUse**: Regel-Verstöße werden automatisch blockiert
- ✅ **Kein manueller Aufruf nötig**: Hooks laufen automatisch
- ✅ **Konsistente Qualität**: Kein "vergessen" mehr möglich

---

## 📋 Session-Start Checklist (für KI)

Bei Session-Start soll die KI diese Checklist abarbeiten:

```markdown
🤖 SESSION-START CHECKLIST:

1. Bestätige welche Dateien gelesen wurden:
   - [ ] PROJECT-RULES.md (Regelwerk-Index)
   - [ ] ROADMAP.md (aktuelle Phase: ?)
   - [ ] WORKLOG.md (letzter Eintrag: ?)
   - [ ] ADR-Template.md (Architektur-Entscheidungen)

2. Fasse aktuellen Projekt-Status zusammen (1-2 Sätze):
   - Was läuft gerade? (aktive ROADMAP Phase)
   - Was wurde zuletzt gemacht? (letzter WORKLOG Eintrag)

3. Bestätige Hook-Status:
   - [ ] UserPromptSubmit Hook aktiv (.claude/hooks/)
   - [ ] PreToolUse Hook aktiv (.claude/hooks/)

4. Bereit für Feature-Arbeit nach CORE-WORKFLOW.md
```

**Für User**: Bitte KI bei Session-Start diese Checklist durchzugehen!

**Beispiel-Prompt**:
```
Hi! Neue Session. Bitte gehe Session-Start Checklist durch.
```

---

**Version**: 1.0
**Letzte Aktualisierung**: 2025-10-08
**Bei Fragen**: Siehe einzelne Regel-Dateien in `.claude/rules/`
