# Workflow-Modi: Setup vs. Feature

Diese Datei erklärt die zwei verschiedenen Entwicklungsmodi in diesem Template.

---

## 🎯 Warum zwei Modi?

**Problem:** Ein einziger Workflow funktioniert nicht für alle Szenarien.

- **Initiales Setup:** Braucht umfangreichen, durchlaufenden Workflow (viele Dependencies)
- **Feature-Entwicklung:** Braucht kleine, strukturierte, dokumentierte Schritte

**Lösung:** Zwei separate Modi mit unterschiedlichen Workflows!

---

## 🔧 Modus 1: Setup-Modus

### Zweck
**Von leerem Template zu lauffähiger App in EINEM Durchlauf**

### Wann nutzen?
- ✅ Neue App wird von Grund auf erstellt
- ✅ Template wird zum ersten Mal verwendet
- ✅ User nutzt `/setup` Command
- ✅ ROADMAP.md existiert noch nicht

### Workflow
**6 Phasen** (siehe [AGENT-SETUP.md](AGENT-SETUP.md)):

1. Anforderungen verstehen
2. API-Design (Contract First)
3. Backend-Implementierung
4. Frontend-Implementierung
5. Infrastruktur (optional)
6. **Validation & Testing** ⚠️ MANDATORY CHECKPOINT

### Erfolgskriterium
**Setup ist abgeschlossen wenn:**
- ✅ Alle 6 Phasen durchlaufen
- ✅ ALLE Validierungen in Phase 6 erfolgreich
- ✅ ROADMAP.md initialisiert (Feature 0 closed)
- ✅ WORKLOG.md initialisiert

**Erst dann:** Übergang zu Feature-Modus

### Dokumentation
- **AGENT-SETUP.md** - Kompletter Workflow
- **CLAUDE.md** - Template-Übersicht & Hot-Swap-System
- **packages/*/README.md** - Package-Spezifikationen

### Besonderheiten
- Umfangreich & durchlaufend
- KEINE Feature-basierte Fragmentierung
- Lockere Hook-Enforcement (noch keine ROADMAP erforderlich)
- Validation ist GATE zum Feature-Modus

---

## 🚀 Modus 2: Feature-Modus

### Zweck
**Strukturierte, testbare, dokumentierte Weiterentwicklung**

### Wann nutzen?
- ✅ Setup ist abgeschlossen (ROADMAP.md existiert mit Feature 0 closed)
- ✅ User will Feature hinzufügen
- ✅ User will Bug fixen
- ✅ User will etwas ändern/erweitern

### Workflow
**4 Schritte** (siehe [AGENT-FEATURE.md](AGENT-FEATURE.md)):

1. Feature planen (ROADMAP.md updaten)
2. Feature implementieren (Task für Task)
3. Feature validieren (Build, Tests, manuell)
4. Feature abschließen (ROADMAP + WORKLOG updaten)

### Erfolgskriterium
**Feature ist abgeschlossen wenn:**
- ✅ Alle Tasks in ROADMAP.md als ✅ markiert
- ✅ Alle Validierungen erfolgreich
- ✅ ROADMAP.md Phase auf `closed` gesetzt
- ✅ WORKLOG.md mit Feature-Eintrag aktualisiert

### Dokumentation
- **AGENT-FEATURE.md** - Feature-Workflow
- **PROJECT-RULES.md** - Regelwerk-Index
- **.claude/rules/CORE-WORKFLOW.md** - Detaillierter Workflow
- **.claude/rules/CODE-CONVENTIONS.md** - Code-Patterns
- **.claude/rules/VALIDATION-RULES.md** - Validation-Checks
- **ROADMAP.md** - Aktuelle Phase
- **WORKLOG.md** - Historie

### Besonderheiten
- Klein & fokussiert (1 Feature = 1 Funktion)
- Strikte Hook-Enforcement (aktive ROADMAP-Phase erforderlich)
- ROADMAP + WORKLOG kontinuierlich gepflegt
- Validation vor jedem Feature-Abschluss

---

## 🔄 Übergang: Setup → Feature

### Automatischer Übergang

**Trigger:** Setup Phase 6 (Validation) erfolgreich abgeschlossen

**Was passiert:**

1. **Setup-Modus:** Arbeitet 6 Phasen ab
2. **Phase 6:** ALLE Validierungen müssen ✅ sein
3. **Wenn alle ✅:**
   - ROADMAP.md wird initialisiert mit "Feature 0 - Initial Setup - closed"
   - WORKLOG.md wird initialisiert mit Setup-Eintrag
   - User wird informiert: "Setup abgeschlossen ✅ - Bereit für Feature-Entwicklung"
4. **Nächster User-Prompt:**
   - Hook erkennt: ROADMAP.md existiert mit Feature 0 closed
   - → Feature-Modus ist automatisch aktiv
   - Feature-basierte Entwicklung beginnt

### Beispiel

```
Session 1: Setup
-----------------
User: /setup
      Erstelle Todo-App mit CRUD + React

KI: [Setup-Modus aktiv]
    [Arbeitet 6 Phasen ab]
    [Phase 6: Alle Validierungen ✅]

    ✅ Setup abgeschlossen!
    ROADMAP.md + WORKLOG.md initialisiert.
    Bereit für Feature-Entwicklung!

---

Session 2: Features
-------------------
User: Füge Suchfeld für Tasks hinzu

KI: [Hook erkennt: ROADMAP.md mit Feature 0 closed]
    [Feature-Modus automatisch aktiv]

    Erstelle Feature 1 in ROADMAP.md...
    [Feature-basierte Entwicklung]
```

---

## 🤖 Hook-System Integration

Hooks erkennen Modus automatisch und enforced entsprechende Regeln:

- **Setup-Modus**: Lockere Prüfungen, Validation als GATE
- **Feature-Modus**: Strikte Prüfungen, aktive ROADMAP-Phase erforderlich

**Details & Konfiguration:** Siehe [PROJECT-RULES.md](PROJECT-RULES.md#-automatische-enforcement-hooks)

---

## 📊 Vergleich: Setup vs. Feature

| Aspekt | Setup-Modus | Feature-Modus |
|--------|-------------|---------------|
| **Trigger** | `/setup` oder keine ROADMAP.md | ROADMAP.md mit Feature 0 closed |
| **Workflow** | 6 Phasen, durchlaufend | 4 Schritte, iterativ |
| **Größe** | Umfangreich (komplette App) | Klein (1 Feature = 1 Funktion) |
| **ROADMAP.md** | Wird am Ende initialisiert | Muss existieren & gepflegt werden |
| **WORKLOG.md** | Wird am Ende initialisiert | Nach jedem Feature aktualisiert |
| **Hook-Enforcement** | Locker (noch keine ROADMAP) | Strikt (aktive Phase erforderlich) |
| **Validation** | MANDATORY GATE zum Feature-Modus | Vor jedem Feature-Abschluss |
| **Dokumentation** | AGENT-SETUP.md | AGENT-FEATURE.md |

---

## 🎯 Entscheidungshilfe: Welcher Modus?

### Setup-Modus wählen wenn:

- ✅ **Neu:** Projekt wird zum ersten Mal aufgesetzt
- ✅ **Umfangreich:** Viele Dependencies müssen einmalig durchlaufen
- ✅ **Bootstrap:** Von 0 zu lauffähiger App
- ✅ **Command:** User nutzt `/setup`

### Feature-Modus wählen wenn:

- ✅ **Etabliert:** App läuft bereits
- ✅ **Klein:** Änderung/Feature ist abgrenzbar
- ✅ **Strukturiert:** Feature soll dokumentiert & testbar sein
- ✅ **Iterativ:** Weiterentwicklung Schritt für Schritt

### Beispiele

```
✅ Setup-Modus:
- "Erstelle neue Todo-App mit CRUD + React"
- "/setup - Baue E-Commerce-Plattform mit User-Management"
- "Bootstrap neues Projekt basierend auf Template"

✅ Feature-Modus:
- "Füge Suchfeld für Tasks hinzu"
- "Implementiere User-Login"
- "Fixe Bug: Tasks werden nicht persistiert"
- "Ändere Design der Navbar"
```

---

## 🚨 Häufige Fehler

### ❌ Fehler 1: Feature-Modus ohne Setup

**Problem:** User will Feature implementieren, aber ROADMAP.md existiert nicht

**Symptom:** Hook zeigt "⚠️ ROADMAP.md nicht gefunden!"

**Lösung:** Erst Setup durchführen mit `/setup`, dann Features

---

### ❌ Fehler 2: Setup-Workflow für kleine Änderungen

**Problem:** User will nur Button-Farbe ändern, KI startet 6-Phasen-Workflow

**Symptom:** Massiver Overhead für triviale Änderung

**Lösung:** Feature-Modus nutzen (wenn ROADMAP.md existiert)

---

### ❌ Fehler 3: Setup abschließen ohne Validation

**Problem:** KI meldet "Setup fertig" aber Tests schlagen fehl

**Symptom:** Feature-Modus startet auf kaputter Basis

**Lösung:** Phase 6 (Validation) ist MANDATORY - ALLE Checks müssen ✅ sein!

---

### ❌ Fehler 4: Modi manuell wechseln

**Problem:** User versucht manuell zwischen Modi zu wechseln

**Symptom:** Hook injiziert falschen Kontext

**Lösung:** Modi werden AUTOMATISCH erkannt - nichts manuell tun!

---

## 📚 Weitere Ressourcen

### Dokumentation

- **[AGENT.md](AGENT.md)** - Router zwischen Modi
- **[AGENT-SETUP.md](AGENT-SETUP.md)** - Setup-Modus Workflow
- **[AGENT-FEATURE.md](AGENT-FEATURE.md)** - Feature-Modus Workflow
- **[PROJECT-RULES.md](PROJECT-RULES.md)** - Regelwerk-Index

### Hooks

- **[user-prompt-submit.py](.claude/hooks/user-prompt-submit.py)** - Modus-Erkennung & Injection
- **[pre-tool-use.py](.claude/hooks/pre-tool-use.py)** - Enforcement
- **[enforcement-rules.json](.claude/rules/enforcement-rules.json)** - Konfiguration

### Rules

- **[CORE-WORKFLOW.md](.claude/rules/CORE-WORKFLOW.md)** - Feature-Workflow
- **[CODE-CONVENTIONS.md](.claude/rules/CODE-CONVENTIONS.md)** - Code-Patterns
- **[VALIDATION-RULES.md](.claude/rules/VALIDATION-RULES.md)** - Validation-Checks

---

## ✅ Best Practices

### Für Setup-Modus:

1. ✅ **Alle 6 Phasen durchlaufen** - Keine Abkürzungen!
2. ✅ **Phase 6 ernst nehmen** - ALLE Validierungen müssen ✅ sein
3. ✅ **ROADMAP/WORKLOG initialisieren** - Nach erfolgreicher Validation
4. ✅ **User informieren** - "Setup abgeschlossen ✅"

### Für Feature-Modus:

1. ✅ **Klein & fokussiert** - Ein Feature = Eine Funktion
2. ✅ **ROADMAP aktuell halten** - Nach jedem Task
3. ✅ **Tests während Entwicklung** - Nicht nachträglich
4. ✅ **Validation vor Abschluss** - Immer!
5. ✅ **WORKLOG nach Feature** - Dokumentiere was gebaut wurde

### Allgemein:

1. ✅ **Modi automatisch erkennen lassen** - Hook macht das
2. ✅ **Richtige Dokumentation lesen** - AGENT-SETUP.md vs. AGENT-FEATURE.md
3. ✅ **Validation nicht überspringen** - Qualität > Geschwindigkeit
4. ✅ **Bei Unklarheit: User fragen** - Besser nachfragen als falsch machen

---

**Version**: 1.0
**Letzte Aktualisierung**: 2025-10-08
**Bei Fragen**: Siehe AGENT.md für Quick Decision Tree
