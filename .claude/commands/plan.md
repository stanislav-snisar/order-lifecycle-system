# Plan Command - Feature Planning Session

**PLANNING-MODUS AKTIVIERT**

---

## 🎯 Planning-Konzept

Feature-Entwicklung ist in **zwei Sessions** aufgeteilt:

| Session | Phase | Inhalt |
|---------|-------|--------|
| 1 | **Planning** | Fragen stellen, Plan erstellen, User-Review, **SESSION BEENDEN** |
| 2 | **Implementation** | Plan laden, Tasks abarbeiten, Validation |

**Vorteil**: Maximaler Kontext für Planung, maximaler Kontext für Code.

**WICHTIG**: Die Sessions MÜSSEN getrennt sein! Nach Plan-Approval wird ALLES blockiert!

---

## 🔄 5-Stufen Planning-Workflow

```
┌─────────────────────┐
│ 1. PLANNING_QUESTIONS │  ← Mindestens 3 Fragen stellen!
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 2. PLANNING_DESIGN   │  ← Plan erstellen (Template nutzen!)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 3. PLAN_REVIEW       │  ← User-Feedback einholen
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 4. PLAN_APPROVED     │  ← 🛑 HARD STOP! Session MUSS enden!
└─────────────────────┘
           │
           ▼
    [NEUE SESSION]
           │
           ▼
┌─────────────────────┐
│ 5. IMPLEMENTATION    │  ← In neuer Session
└─────────────────────┘
```

---

## 📋 Stage 1: PLANNING_QUESTIONS

### Deine Aufgaben:

**Du MUSST mindestens 3 Fragen stellen BEVOR du den Plan erstellst!**

1. **SCOPE & EDGE CASES**
   - Was genau soll gebaut werden?
   - Welche Edge Cases gibt es?
   - Was ist NICHT Teil des Features?

2. **DATEN & ENTITIES**
   - Welche Daten/Entities sind betroffen?
   - Gibt es neue Felder/Eigenschaften?
   - Wie werden Daten persistiert?

3. **UI/UX DETAILS**
   - Wie soll es aussehen?
   - Welche Interaktionen gibt es?
   - Gibt es Design-Vorgaben?

4. **ABHÄNGIGKEITEN**
   - Was muss vorher existieren?
   - Gibt es externe APIs/Services?
   - Welche bestehenden Features sind betroffen?

5. **VALIDATION-KRITERIEN**
   - Woran erkennt man dass es funktioniert?
   - Welche Tests sind nötig?
   - Wie validiert der User das Feature?

### Erlaubt in dieser Stage:
✅ Dateien lesen (Code verstehen)
✅ Fragen stellen

### Blockiert in dieser Stage:
❌ Plan erstellen
❌ Dateien schreiben

### Nächster Schritt:
Sage: "Ich habe genug Informationen, ich erstelle jetzt den Plan"

---

## 📋 Stage 2: PLANNING_DESIGN

### Deine Aufgaben:

1. **Plan erstellen mit Template**
   - Das Template wird automatisch angezeigt
   - NUTZE ES EXAKT!
   - Fülle ALLE Pflichtfelder aus

2. **Pflichtfelder im Plan:**

```markdown
## Analysierte Fragen (PFLICHT - mindestens 3 von 5!)

### 1. SCOPE & EDGE CASES
**Frage an User**: [Die konkrete Frage]
**Antwort**: [User-Antwort]

### 2. DATEN & ENTITIES
**Frage an User**: [Die konkrete Frage]
**Antwort**: [User-Antwort]

[... mindestens 3 Kategorien ...]
```

### Erlaubt in dieser Stage:
✅ Dateien lesen
✅ Plan schreiben in `.claude/plans/<feature-name>.md`

### Blockiert in dieser Stage:
❌ Source-Code schreiben
❌ ROADMAP.md/WORKLOG.md ändern

### Nächster Schritt:
Präsentiere den Plan dem User

---

## 📋 Stage 3: PLAN_REVIEW

### Deine Aufgaben:

1. **Plan präsentieren**
   - Zusammenfassung zeigen
   - Auf Feedback warten

2. **Bei Änderungswünschen**
   - Plan anpassen
   - Erneut präsentieren

3. **Bei Zufriedenheit**
   - Status auf "APPROVED" setzen
   - → Wechselt automatisch zu Stage 4

### Präsentations-Format:

```
📋 IMPLEMENTATION PLAN: [Feature-Name]

[Zusammenfassung]

ANALYSIERTE FRAGEN:
- Scope: [...]
- Daten: [...]
- UI/UX: [...]

TASKS:
1. [Task 1]
2. [Task 2]
...

═══════════════════════════════════════════════════════════════

Bist du mit diesem Plan einverstanden?
- Bei Änderungswünschen: Beschreibe was angepasst werden soll
- Bei Zufriedenheit: Sage "Plan ist gut" / "Passt"
```

---

## 📋 Stage 4: PLAN_APPROVED

### 🛑 HARD STOP!

**Diese Stage blockiert ALLE Aktionen!**

Wenn du hier bist:
- Plan wurde gespeichert
- Session ist BEENDET
- Du kannst NICHTS mehr tun

### Nächste Schritte (für den User):

1. Diese Session schließen
2. NEUE Claude Code Session starten
3. In neuer Session sagen:
   - "Implementiere [Feature-Name]" ODER
   - "Lade Plan aus .claude/plans/[feature-name].md"

---

## 🚫 Was NICHT erlaubt ist (in keiner Stage)

❌ Source-Code schreiben
❌ ROADMAP.md erstellen/ändern
❌ WORKLOG.md aktualisieren
❌ Package-Code anfassen
❌ Nach Plan-Approval weitermachen

---

## ✅ Was erlaubt ist

✅ Dateien lesen (Code verstehen)
✅ Fragen stellen (Stage 1)
✅ Plan erstellen (Stage 2)
✅ Plan editieren (Stage 2-3)
✅ Plan als APPROVED markieren (Stage 3)

---

## 📖 Referenzen

- **AGENT-FEATURE.md** - Feature-Workflow (nach Planning)
- **ADR-Template.md** - Aktueller Tech-Stack
- **CLAUDE.md** - Template-Regeln
- **.claude/plans/TEMPLATE.md** - Plan-Vorlage (wird automatisch injiziert)

