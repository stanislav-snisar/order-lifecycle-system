# KI-Agent Instruktionen

Diese Datei ist der **Router** zwischen zwei Entwicklungsmodi.

**Für Details zu den Modi:** Siehe [WORKFLOW-MODES.md](WORKFLOW-MODES.md)

---

## 📋 Quick Decision Tree

```
User-Prompt erhalten
    │
    ├─ /setup Command ODER "neue App erstellen"?
    │   └─ JA → AGENT-SETUP.md (Setup-Modus)
    │
    └─ ROADMAP.md existiert mit Feature 0 closed?
        ├─ JA → AGENT-FEATURE.md (Feature-Modus)
        └─ NEIN → AGENT-SETUP.md (Setup-Modus)
```

---

## 🚀 Beispiele

### Beispiel 1: Initiales Setup
```
User: /setup
      Erstelle eine Todo-App mit CRUD-API und React Frontend
```
**→ Nutze [AGENT-SETUP.md](AGENT-SETUP.md)**

---

### Beispiel 2: Feature nach Setup
```
User: Füge ein Suchfeld für Tasks hinzu
```
**Wenn ROADMAP.md existiert:**
**→ Nutze [AGENT-FEATURE.md](AGENT-FEATURE.md)**

**Wenn ROADMAP.md NICHT existiert:**
**→ User fragen: "Soll ich zuerst Setup durchführen? Nutze `/setup` Command"**

---

### Beispiel 3: Bug-Fix nach Setup
```
User: Der Login funktioniert nicht mehr, bitte fixen
```
**Wenn ROADMAP.md existiert:**
**→ Nutze [AGENT-FEATURE.md](AGENT-FEATURE.md)** (Bug-Fix = Feature)

---

## ✅ Do's & Don'ts

### ✅ DO

- **Modus korrekt erkennen** (Setup vs. Feature)
- **Richtige Dokumentation lesen** (AGENT-SETUP.md vs. AGENT-FEATURE.md)
- **Validation durchführen** vor "fertig" melden
- **ROADMAP + WORKLOG pflegen** (im Feature-Modus)

### ❌ DON'T

- Setup-Workflow für Features nutzen (zu umfangreich)
- Feature-Workflow für Setup nutzen (zu fragmentiert)
- Validation überspringen
- "Fertig" sagen ohne alle Checks ✅

---

## 🆘 Bei Unklarheit

**Frage dich:**
1. Existiert ROADMAP.md mit Feature 0 closed?
   - JA → Feature-Modus (AGENT-FEATURE.md)
   - NEIN → Setup-Modus (AGENT-SETUP.md)

2. Will User neue App oder Feature?
   - Neue App → Setup-Modus
   - Feature/Change → Feature-Modus

3. Wurde `/setup` genutzt?
   - JA → Setup-Modus

**Im Zweifel:** User fragen!

---

## 📖 Weiterführende Dokumentation

| Thema | Datei |
|-------|-------|
| **Setup-Workflow** | [AGENT-SETUP.md](AGENT-SETUP.md) |
| **Feature-Workflow** | [AGENT-FEATURE.md](AGENT-FEATURE.md) |
| **Modi-Erklärung** | [WORKFLOW-MODES.md](WORKFLOW-MODES.md) |
| **Regelwerk-Index** | [PROJECT-RULES.md](PROJECT-RULES.md) |
| **Hook-System** | [PROJECT-RULES.md](PROJECT-RULES.md#-automatische-enforcement-hooks) |

---

**Version**: 3.0 | **Aktualisiert**: 2025-01-20
