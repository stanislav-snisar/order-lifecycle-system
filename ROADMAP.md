# Projekt Roadmap

Die Roadmap beschreibt die Entwicklung in **Features**.
Jedes Feature umfasst abgeschlossene Arbeitspakete (Funktionen, Integrationen, Infrastruktur).
Ein Feature ist abgeschlossen, wenn **alle Punkte** erledigt und getestet sind.

---

## Pflegehinweise für KI-Agents

- Feature-Status: `open` | `in-progress` | `closed`.
- Features **nicht löschen**, nur den Status ändern.
- Einzelne Tasks in einem Feature:  
  - ✅ markieren = erledigt (mit Datum, z. B. [2025-10-07]).  
  - ❌ markieren = verworfen (mit Datum).  
- Änderungen **immer chronologisch** dokumentieren.  
- Verweise auf ADRs ergänzen, falls eine Entscheidung betroffen ist.  
- Roadmap **nicht mit Business-Logik füllen** → nur Struktur + Fortschritt.  

---

## Struktur eines Features

### Feature X – [Titel] – *Status*
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

*(bei Erledigung/Verwerfung entsprechend mit ✅ oder ❌ markieren)*

---

## Beispiel (kann nach Projektstart entfernt werden)

### Feature 0 – Bootstrap – closed
- ✅ [2025-10-07] Initiales Monorepo eingerichtet
- ✅ [2025-10-07] CI-Basis erstellt

---

### Feature 1 – Hook-basiertes Regelwerk-Enforcement – closed
- ✅ [2025-10-08] .claude/rules/ Struktur erstellt (CORE-WORKFLOW, VALIDATION-RULES, CODE-CONVENTIONS)
- ✅ [2025-10-08] PROJECT-RULES.md als Index erstellt
- ✅ [2025-10-08] UserPromptSubmit Hook implementiert (Auto-Inject Regelwerk)
- ✅ [2025-10-08] PreToolUse Hook implementiert (Auto-Validate vor Edit/Write)
- ✅ [2025-10-08] enforcement-rules.json Konfiguration erstellt
- ✅ [2025-10-08] PROMPT-ADDON.md um Hook-Dokumentation erweitert

**ADR-Verweis**: Keine Architektur-Entscheidung (neue Feature-Implementierung)

---

### Feature 2 – Setup vs. Feature Modus-System – closed
- ✅ [2025-10-08] AGENT.md aufgeteilt in Router (AGENT.md), AGENT-SETUP.md, AGENT-FEATURE.md
- ✅ [2025-10-08] /setup Command erstellt (.claude/commands/setup.md)
- ✅ [2025-10-08] UserPromptSubmit Hook erweitert mit Modus-Erkennung
- ✅ [2025-10-08] WORKFLOW-MODES.md erstellt (Dokumentation Setup vs. Feature)
- ✅ [2025-10-08] PROJECT-RULES.md aktualisiert (Verweis auf Modus-System)
- ✅ [2025-10-08] enforcement-rules.json erweitert (Setup-Modus Konfiguration)
- ✅ [2025-10-08] ROADMAP.md aktualisiert

**ADR-Verweis**: Keine Architektur-Entscheidung (Workflow-Verbesserung)

---

## Backlog

### Feature 2 – [Nächstes Feature] – open
- [ ] Task 1 (wird bei Feature-Start definiert)
- [ ] Task 2
- [ ] Task 3  
