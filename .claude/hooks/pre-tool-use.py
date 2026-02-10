#!/usr/bin/env python3
"""
PreToolUse Hook - Auto-Validate vor Edit/Write

Läuft automatisch vor jedem Edit/Write von KI.
Zweck: Blockiert Regel-Verstöße (Code ohne ROADMAP Task, etc.)
"""

import json
import sys
import re
from pathlib import Path
from datetime import datetime

# =============================================================================
# PLANNING STATE MANAGEMENT (5-Stufen System)
# =============================================================================

PLANNING_STAGES = ["PLANNING_QUESTIONS", "PLANNING_DESIGN", "PLAN_REVIEW", "PLAN_APPROVED"]


def read_planning_state(project_root):
    """Liest den Planning-State aus planning-state.json"""
    state_file = project_root / ".claude/state/planning-state.json"

    if not state_file.exists():
        # Fallback: Prüfe alte planning-active.txt
        old_state = project_root / ".claude/state/planning-active.txt"
        if old_state.exists():
            return {"stage": "PLANNING_QUESTIONS", "legacy": True}
        return None

    try:
        with open(state_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return None


def write_planning_state(project_root, state_data):
    """Schreibt den Planning-State in planning-state.json"""
    state_dir = project_root / ".claude/state"
    state_file = state_dir / "planning-state.json"

    try:
        state_dir.mkdir(parents=True, exist_ok=True)
        with open(state_file, 'w', encoding='utf-8') as f:
            json.dump(state_data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        sys.stderr.write(f"Fehler beim Schreiben des Planning-State: {e}\n")


def get_planning_stage(project_root):
    """Gibt den aktuellen Planning-Stage zurück oder None"""
    state = read_planning_state(project_root)
    if state:
        return state.get("stage", "PLANNING_QUESTIONS")
    return None

def get_project_root():
    """Findet Projekt-Root (3 Ebenen höher von .claude/hooks/)"""
    return Path(__file__).parent.parent.parent.resolve()

def load_enforcement_rules(project_root):
    """Lädt Enforcement-Regeln"""
    rules_path = project_root / ".claude" / "rules" / "enforcement-rules.json"

    if not rules_path.exists():
        # Defaults
        return {
            "block_code_edit_without_active_task": True,
            "require_worklog_update_within_hours": 2,
            "keywords_requiring_adr": [
                "database migration",
                "package swap",
                "architecture change",
                "technology change"
            ],
            "source_code_extensions": [
                ".ts", ".tsx", ".js", ".jsx",
                ".py", ".go", ".java", ".rs"
            ],
            "preToolUse": {
                "setup_mode": {
                    "skip_active_task_check": True,
                    "skip_worklog_check": True,
                    "check_adr": True
                },
                "feature_mode": {
                    "strict_active_task_check": True,
                    "strict_worklog_check": True,
                    "strict_adr_check": True
                }
            }
        }

    with open(rules_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def detect_mode(project_root):
    """Erkennt ob Setup-Modus oder Feature-Modus"""
    roadmap = project_root / "ROADMAP.md"

    # Kein ROADMAP = Setup-Modus
    if not roadmap.exists():
        return "SETUP_MODE"

    content = roadmap.read_text(encoding='utf-8')

    # ROADMAP existiert aber Feature 0 nicht closed = Setup-Modus
    if "Feature 0" in content and "closed" in content:
        # Prüfe ob Feature 0 wirklich closed ist (nicht nur das Wort irgendwo)
        lines = content.split('\n')
        for i, line in enumerate(lines):
            if "Feature 0" in line or "feature 0" in line.lower():
                # Schaue ob "closed" in gleicher Zeile oder nächsten 2 Zeilen
                context = ' '.join(lines[i:min(i+3, len(lines))]).lower()
                if "closed" in context:
                    return "FEATURE_MODE"

        # Feature 0 gefunden aber nicht closed
        return "SETUP_MODE"

    # ROADMAP existiert aber kein Feature 0 = Setup-Modus
    return "SETUP_MODE"

def is_source_code_file(file_path, rules):
    """Prüft ob Datei Source-Code ist"""
    extensions = rules.get("source_code_extensions", [])
    return any(file_path.endswith(ext) for ext in extensions)

def has_active_roadmap_task(project_root):
    """Prüft ob ROADMAP.md einen aktiven Task hat"""
    roadmap_path = project_root / "ROADMAP.md"

    if not roadmap_path.exists():
        return False, "ROADMAP.md nicht gefunden"

    content = roadmap_path.read_text(encoding='utf-8')

    # Prüfe ob es "in-progress" gibt (entweder Phase oder Task)
    if "in-progress" in content.lower():
        return True, None

    # Prüfe ob es eine open Phase gibt (erlaubt auch)
    if "– open" in content or "- open" in content:
        return True, None

    return False, "Keine aktive Phase/Task in ROADMAP.md gefunden"

def check_roadmap_worklog_creation(tool_name, tool_input, project_root, mode):
    """
    Prüft ob ROADMAP.md oder WORKLOG.md VOR User-Approval erstellt werden.

    Blockiert wenn:
    - ROADMAP.md oder WORKLOG.md werden erstellt (Write)
    - Ohne dass User zufrieden ist

    WICHTIG: Diese Prüfung ist IMMER aktiv - Setup UND Feature Mode!
    """
    file_path = tool_input.get("file_path", "")

    # Prüfe nur bei ROADMAP.md oder WORKLOG.md Erstellung
    if not (file_path.endswith("ROADMAP.md") or file_path.endswith("WORKLOG.md")):
        return False, None

    # Prüfe nur bei Write (Neu-Erstellung)
    if tool_name != "Write":
        return False, None

    # Wenn Datei bereits existiert, ist es ein Edit → erlauben
    roadmap_path = project_root / "ROADMAP.md"
    worklog_path = project_root / "WORKLOG.md"

    if file_path.endswith("ROADMAP.md") and roadmap_path.exists():
        return False, None  # Edit erlaubt

    if file_path.endswith("WORKLOG.md") and worklog_path.exists():
        return False, None  # Edit erlaubt

    # NEU-Erstellung von ROADMAP/WORKLOG → Prüfe User-Approval
    # WICHTIG: Diese Prüfung kann nicht automatisch erfolgen, da wir keinen Chat-Kontext haben
    # Stattdessen blockieren wir IMMER und fordern User-Approval

    mode_text = "Setup" if mode == "SETUP_MODE" else "Feature"
    file_name = "ROADMAP.md" if file_path.endswith("ROADMAP.md") else "WORKLOG.md"

    return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 {file_name}-ERSTELLUNG BLOCKIERT - USER-APPROVAL FEHLT!
╚══════════════════════════════════════════════════════════════════════════╝

Du versuchst {file_name} zu erstellen, aber es fehlt die User-Bestätigung!

⚠️  KRITISCH: Du darfst {file_name} NUR erstellen NACHDEM User bestätigt hat
             dass die Implementierung zufriedenstellend ist!

═══════════════════════════════════════════════════════════════════════════

📋 PFLICHT-WORKFLOW (MUSS befolgt werden):

1️⃣  ERST: Technische Validierungen durchführen
   ✅ pnpm -r build          (Build muss erfolgreich sein)
   ✅ pnpm -r typecheck      (Keine TypeScript-Fehler)
   ✅ pnpm test              (Alle Tests grün)
   ✅ Server-Start testen    (API läuft auf 3001)
   ✅ Frontend-Start testen  (Frontend läuft auf 3000)
   ✅ Manuelle Funktions-Tests (Feature/Setup funktioniert wie erwartet)
   ✅ 🌐 Chrome MCP UI-Tests (navigate_page, take_snapshot, list_console_messages)

2️⃣  DANN: User um Feedback bitten (MANDATORY!)

   Sage dem User EXPLIZIT:

   "✅ Alle technischen Validierungen erfolgreich!

   [Kurze Zusammenfassung was implementiert wurde]

   🙋 BITTE TESTE DIE IMPLEMENTIERUNG UND GIB MIR FEEDBACK:

   1. Starte Backend: pnpm --filter @app/api dev
   2. Starte Frontend: pnpm --filter @app/frontend dev
   3. Öffne http://localhost:3000
   4. Teste [konkrete Testanweisungen für das Feature/Setup]

   ⚠️  Bist du mit der Implementierung zufrieden, oder gibt es Änderungswünsche?

   Ich warte auf deine Antwort bevor ich {file_name} erstelle."

3️⃣  WARTE auf User-Antwort! (NICHT weitermachen!)

   Falls User zufrieden ist ("Passt!", "Sieht gut aus!", "Alles OK!"):
   → Dann darfst du {file_name} erstellen

   Falls User Änderungswünsche hat:
   → Implementiere Änderungen
   → Validiere erneut (Schritt 1)
   → Frage erneut (Schritt 2)
   → Warte auf Bestätigung (Schritt 3)

═══════════════════════════════════════════════════════════════════════════

📚 Dokumentation:
   • AGENT-SETUP.md (Phase 6 - Setup-Abschluss): User-Approval Checkpoint
   • AGENT-FEATURE.md: Feature-Abnahme-Workflow

═══════════════════════════════════════════════════════════════════════════

❌ VERBOTEN: {file_name} vor User-Bestätigung erstellen
✅ ERLAUBT:  NUR nach expliziter User-Bestätigung erstellen

═══════════════════════════════════════════════════════════════════════════
"""

def check_user_approval_required(tool_input, project_root, mode):
    """
    Prüft ob User-Approval erforderlich ist bevor Feature/Setup abgeschlossen wird.

    Blockiert wenn:
    - ROADMAP.md wird auf "closed" gesetzt
    - Ohne dass User-Approval im aktuellen Chat-Kontext dokumentiert ist

    WICHTIG: Diese Prüfung ist IMMER aktiv - Setup UND Feature Mode!
    """
    file_path = tool_input.get("file_path", "")
    new_string = tool_input.get("new_string", "")
    old_string = tool_input.get("old_string", "")
    content = tool_input.get("content", "")

    # Prüfe nur bei ROADMAP.md Änderungen
    if not file_path.endswith("ROADMAP.md"):
        return False, None

    # Prüfe ob von "in-progress"/"open" auf "closed" gewechselt wird
    # Erweiterte Prüfung: Auch "open" → "closed" blockieren!
    is_closing_feature = (
        # in-progress → closed
        ("in-progress" in old_string.lower() and "closed" in new_string.lower()) or
        ("– in-progress" in old_string and "– closed" in new_string) or
        ("- in-progress" in old_string and "- closed" in new_string) or
        # open → closed
        ("– open" in old_string and "– closed" in new_string) or
        ("- open" in old_string and "- closed" in new_string) or
        # Feature X - ... → Feature X - closed
        (("feature" in old_string.lower() or "setup" in old_string.lower()) and
         "closed" in new_string.lower() and
         "closed" not in old_string.lower())
    )

    if not is_closing_feature:
        return False, None

    # WICHTIG: Prüfe ob User-Approval dokumentiert ist
    # Wir suchen nach einem USER_APPROVED Marker in der Nähe der Änderung
    # Dieser Marker sollte vom AI in einem vorherigen Schritt gesetzt worden sein

    # Lese aktuelle ROADMAP.md
    roadmap_path = project_root / "ROADMAP.md"
    current_content = roadmap_path.read_text(encoding='utf-8') if roadmap_path.exists() else ""

    # Suche nach User-Approval Marker in den letzten Zeilen
    # Format: "<!-- USER_APPROVED: YYYY-MM-DD HH:MM -->"
    approval_marker_pattern = r"<!--\s*USER_APPROVED:\s*\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}\s*-->"

    # Prüfe auch ob in new_string der Marker gesetzt wird
    import re
    has_approval_in_new = re.search(approval_marker_pattern, new_string)
    has_approval_in_current = re.search(approval_marker_pattern, current_content)

    if has_approval_in_new or has_approval_in_current:
        return False, None  # Approval vorhanden, erlauben

    # KEINE Approval gefunden - blockieren!
    mode_text = "Setup" if mode == "SETUP_MODE" else "Feature"

    return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 {mode_text}-ABSCHLUSS BLOCKIERT - USER-APPROVAL FEHLT!
╚══════════════════════════════════════════════════════════════════════════╝

Du versuchst eine Phase/Feature als "closed" zu markieren, aber es fehlt die
User-Bestätigung!

⚠️  KRITISCH: Du darfst NIEMALS eigenständig entscheiden dass etwas "fertig" ist!
             NUR der User darf das bestätigen!

═══════════════════════════════════════════════════════════════════════════

📋 PFLICHT-WORKFLOW (MUSS befolgt werden):

1️⃣  ERST: Technische Validierungen durchführen
   ✅ pnpm -r build          (Build muss erfolgreich sein)
   ✅ pnpm -r typecheck      (Keine TypeScript-Fehler)
   ✅ pnpm test              (Alle Tests grün)
   ✅ Server-Start testen    (API läuft auf 3001)
   ✅ Frontend-Start testen  (Frontend läuft auf 3000)
   ✅ Manuelle Funktions-Tests (Feature/Setup funktioniert wie erwartet)
   ✅ 🌐 Chrome MCP UI-Tests (navigate_page, take_snapshot, list_console_messages)

2️⃣  DANN: User um Feedback bitten (MANDATORY!)

   Sage dem User EXPLIZIT:

   "✅ Alle technischen Validierungen erfolgreich!

   [Kurze Zusammenfassung was implementiert wurde]

   🙋 BITTE TESTE DIE IMPLEMENTIERUNG UND GIB MIR FEEDBACK:

   1. Starte Backend: pnpm --filter @app/api dev
   2. Starte Frontend: pnpm --filter @app/frontend dev
   3. Öffne http://localhost:3000
   4. Teste [konkrete Testanweisungen für das Feature/Setup]

   ⚠️  Bist du mit der Implementierung zufrieden, oder gibt es Änderungswünsche?

   Ich warte auf deine Antwort bevor ich das {mode_text} abschließe."

3️⃣  WARTE auf User-Antwort! (NICHT weitermachen!)

   Falls User zufrieden ist ("Passt!", "Sieht gut aus!", "Alles OK!"):
   → Dann darfst du ROADMAP.md auf "closed" setzen

   Falls User Änderungswünsche hat:
   → Implementiere Änderungen
   → Validiere erneut (Schritt 1)
   → Frage erneut (Schritt 2)
   → Warte auf Bestätigung (Schritt 3)

═══════════════════════════════════════════════════════════════════════════

📚 Dokumentation:
   • AGENT-SETUP.md (Phase 6 - Setup-Abschluss): User-Approval Checkpoint
   • AGENT-FEATURE.md: Feature-Abnahme-Workflow

═══════════════════════════════════════════════════════════════════════════

❌ VERBOTEN: Eigenständig als "fertig" markieren
✅ ERLAUBT:  NUR nach expliziter User-Bestätigung abschließen

═══════════════════════════════════════════════════════════════════════════
"""

def is_planning_mode_active(project_root):
    """Prüft ob Planning-Mode aktiv ist (State-Datei existiert)"""
    # Neues Format: planning-state.json
    new_state = project_root / ".claude/state/planning-state.json"
    if new_state.exists():
        return True
    # Legacy: planning-active.txt
    old_state = project_root / ".claude/state/planning-active.txt"
    return old_state.exists()


def check_plan_questions_filled(plan_content):
    """
    Prüft ob mindestens 3 von 5 Pflichtfragen im Plan beantwortet sind.

    Returns: (is_valid: bool, filled_count: int, message: str|None)
    """
    if not plan_content:
        return False, 0, "Plan-Inhalt ist leer"

    # Zähle ausgefüllte Fragen (nicht "[...]" Placeholder)
    question_sections = [
        "### 1. SCOPE & EDGE CASES",
        "### 2. DATEN & ENTITIES",
        "### 3. UI/UX DETAILS",
        "### 4. ABHÄNGIGKEITEN",
        "### 5. VALIDATION-KRITERIEN"
    ]

    filled_count = 0
    for section in question_sections:
        if section in plan_content:
            # Finde den Abschnitt
            section_start = plan_content.find(section)
            # Finde das Ende (nächster ### oder ---)
            section_end = len(plan_content)
            for marker in ["### ", "---"]:
                next_marker = plan_content.find(marker, section_start + len(section))
                if next_marker > 0 and next_marker < section_end:
                    section_end = next_marker

            section_text = plan_content[section_start:section_end]

            # Prüfe ob Frage und Antwort ausgefüllt sind
            has_question = "**Frage an User**:" in section_text or "**Frage**:" in section_text
            has_answer = "**Antwort**:" in section_text

            if has_question and has_answer:
                # Prüfe ob nicht nur Placeholder
                if "[Die" not in section_text and "[Was" not in section_text:
                    filled_count += 1

    if filled_count >= 3:
        return True, filled_count, None
    else:
        return False, filled_count, f"Nur {filled_count}/5 Pflichtfragen beantwortet (mindestens 3 nötig)"


def check_planning_stage_restrictions(tool_name, tool_input, project_root, rules):
    """
    Stage-spezifische Restrictions für Planning-Mode.

    Stages:
    - PLANNING_QUESTIONS: Nur Read erlaubt
    - PLANNING_DESIGN: Read + Plan-Datei schreiben
    - PLAN_REVIEW: Read + Plan-Datei editieren
    - PLAN_APPROVED: ALLES blockiert (HARD STOP!)

    Returns: (should_block: bool, message: str|None)
    """
    state = read_planning_state(project_root)
    if not state:
        return False, None

    stage = state.get("stage", "PLANNING_QUESTIONS")
    feature_name = state.get("feature", "unnamed-feature")
    file_path = tool_input.get("file_path", "")

    # =========================================================================
    # STAGE: PLAN_APPROVED - HARD STOP! Blockiere ALLES!
    # =========================================================================
    if stage == "PLAN_APPROVED":
        return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🛑 HARD STOP - PLAN WURDE APPROVED!
╚══════════════════════════════════════════════════════════════════════════╝

Der Plan für '{feature_name}' wurde approved.
Diese Session ist BEENDET. Alle Aktionen sind blockiert.

═══════════════════════════════════════════════════════════════════════════

❌ VERBOTEN: Jegliche Aktion in dieser Session

═══════════════════════════════════════════════════════════════════════════

📋 NÄCHSTE SCHRITTE (für den User):

1. Diese Session schließen
2. NEUE Claude Code Session starten
3. In neuer Session: "Implementiere {feature_name}"

═══════════════════════════════════════════════════════════════════════════

Der Plan wird in der neuen Session automatisch erkannt.
"""

    # =========================================================================
    # Für alle anderen Stages: Edit/Write Prüfung
    # =========================================================================
    if tool_name not in ["Edit", "Write"]:
        return False, None  # Read/Glob/Grep immer erlaubt

    # Prüfe ob es eine Plan-Datei ist
    is_plan_file = ".claude/plans/" in file_path or ".claude/plans\\" in file_path
    is_state_file = ".claude/state/" in file_path or ".claude/state\\" in file_path

    # =========================================================================
    # STAGE: PLANNING_QUESTIONS - Keine Writes erlaubt (nur Fragen stellen!)
    # =========================================================================
    if stage == "PLANNING_QUESTIONS":
        # State-Datei Updates sind intern erlaubt
        if is_state_file:
            return False, None

        return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 SCHREIBEN IN FRAGE-PHASE BLOCKIERT!
╚══════════════════════════════════════════════════════════════════════════╝

Du bist in der FRAGE-PHASE (PLANNING_QUESTIONS).
In dieser Phase darfst du noch KEINEN Plan erstellen!

═══════════════════════════════════════════════════════════════════════════

📋 DEINE AUFGABE JETZT:

Stelle mindestens 3 Fragen an den User zu:
1. SCOPE & EDGE CASES - Was genau soll gebaut werden?
2. DATEN & ENTITIES - Welche Daten sind betroffen?
3. UI/UX DETAILS - Wie soll es aussehen?
4. ABHÄNGIGKEITEN - Was muss vorher existieren?
5. VALIDATION - Wie testen wir Erfolg?

═══════════════════════════════════════════════════════════════════════════

📌 NACH DEN FRAGEN:

Sage: "Ich habe genug Informationen, ich erstelle jetzt den Plan"
→ Stage wechselt zu PLANNING_DESIGN
→ Dann darfst du den Plan schreiben

═══════════════════════════════════════════════════════════════════════════
"""

    # =========================================================================
    # STAGE: PLANNING_DESIGN - Plan-Datei schreiben erlaubt
    # =========================================================================
    if stage == "PLANNING_DESIGN":
        if is_plan_file or is_state_file:
            # Prüfe bei Write ob Pflichtfragen ausgefüllt sind
            if tool_name == "Write":
                content = tool_input.get("content", "")
                is_valid, filled_count, error_msg = check_plan_questions_filled(content)

                if not is_valid and "Status: APPROVED" in content:
                    return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 PLAN KANN NICHT APPROVED WERDEN - PFLICHTFRAGEN FEHLEN!
╚══════════════════════════════════════════════════════════════════════════╝

Du versuchst den Plan als APPROVED zu markieren, aber:
{error_msg}

═══════════════════════════════════════════════════════════════════════════

📋 PFLICHTFELDER IM PLAN:

## Analysierte Fragen (PFLICHT - mindestens 3 von 5!)

### 1. SCOPE & EDGE CASES
**Frage an User**: [Konkrete Frage]
**Antwort**: [User-Antwort]

[... mindestens 3 Kategorien ausfüllen ...]

═══════════════════════════════════════════════════════════════════════════

Fülle mindestens 3 Kategorien aus, dann kannst du den Plan approven.
"""
            return False, None

        # Andere Dateien blockiert
        return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 DATEI AUSSERHALB .claude/plans/ BLOCKIERT!
╚══════════════════════════════════════════════════════════════════════════╝

Du bist in der PLANNING_DESIGN Phase.
Du darfst NUR Plan-Dateien schreiben.

Versuchte Datei: {file_path}

═══════════════════════════════════════════════════════════════════════════

✅ ERLAUBT: .claude/plans/{feature_name}.md
🚫 BLOCKIERT: Alles andere

═══════════════════════════════════════════════════════════════════════════
"""

    # =========================================================================
    # STAGE: PLAN_REVIEW - Nur Plan-Datei editieren erlaubt
    # =========================================================================
    if stage == "PLAN_REVIEW":
        if is_plan_file or is_state_file:
            return False, None

        return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 DATEI IN REVIEW-PHASE BLOCKIERT!
╚══════════════════════════════════════════════════════════════════════════╝

Du bist in der PLAN_REVIEW Phase.
Warte auf User-Feedback und editiere nur die Plan-Datei bei Änderungswünschen.

Versuchte Datei: {file_path}

═══════════════════════════════════════════════════════════════════════════

✅ ERLAUBT: Plan-Datei editieren bei Feedback
🚫 BLOCKIERT: Alles andere

═══════════════════════════════════════════════════════════════════════════
"""

    # Fallback: Alte Logik für Kompatibilität
    return check_planning_mode_restrictions(tool_name, tool_input, project_root, rules)


def check_planning_mode_restrictions(tool_name, tool_input, project_root, rules):
    """
    DEPRECATED: Legacy-Funktion für Backwards-Compatibility.
    Nutze check_planning_stage_restrictions() stattdessen.
    """
    # Prüfe ob Planning-Mode aktiv (altes System)
    if not is_planning_mode_active(project_root):
        return False, None

    # In Planning-Mode: Nur bestimmte Write-Operationen erlaubt
    if tool_name in ["Edit", "Write"]:
        file_path = tool_input.get("file_path", "")

        # Erlaubt: .claude/plans/ und .claude/state/
        if ".claude/plans/" in file_path or ".claude/plans\\" in file_path:
            return False, None
        if ".claude/state/" in file_path or ".claude/state\\" in file_path:
            return False, None

        planning_rules = rules.get("planning_mode", {})
        message = planning_rules.get("custom_message") or rules.get("custom_messages", {}).get("planning_mode_code_blocked")

        if not message:
            message = f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 CODE-EDIT IN PLANNING-SESSION BLOCKIERT!
╚══════════════════════════════════════════════════════════════════════════╝

Du befindest dich in einer PLANNING-SESSION.
In dieser Session darfst du NUR Pläne erstellen, KEINEN Code schreiben!

Versuchte Änderung an: {file_path}

═══════════════════════════════════════════════════════════════════════════

✅ ERLAUBT:
   - Dateien lesen (Read, Glob, Grep)
   - Plan-Datei schreiben: .claude/plans/<feature-name>.md

🚫 BLOCKIERT:
   - Source-Code-Dateien (*.ts, *.tsx, *.js, etc.)
   - ROADMAP.md, WORKLOG.md
   - Alle anderen Dateien

═══════════════════════════════════════════════════════════════════════════

Siehe: .claude/commands/plan.md
"""

        return True, message

    return False, None


def check_adr_requirement(content, rules):
    """Prüft ob Content ADR benötigt"""
    keywords = rules.get("keywords_requiring_adr", [])

    for keyword in keywords:
        if keyword.lower() in content.lower():
            return True, keyword

    return False, None

def check_worklog_update_on_feature_close(tool_input, project_root, rules):
    """
    ENFORCEMENT: Blockiert Feature-Close wenn WORKLOG.md nicht aktualisiert wurde.

    Diese Funktion stellt sicher, dass die KI WORKLOG.md schreibt bevor sie
    eine Phase in ROADMAP.md als "closed" markieren kann.

    Returns: (should_block: bool, message: str|None)
    """
    file_path = tool_input.get("file_path", "")
    new_string = tool_input.get("new_string", "")
    old_string = tool_input.get("old_string", "")

    # Nur für ROADMAP.md relevant
    if not file_path.endswith("ROADMAP.md"):
        return False, None

    # Nur wenn Feature → closed (Status-Wechsel)
    is_closing = (
        ("in-progress" in old_string.lower() and "closed" in new_string.lower()) or
        ("– in-progress" in old_string and "– closed" in new_string) or
        ("- in-progress" in old_string and "- closed" in new_string) or
        ("– open" in old_string and "– closed" in new_string) or
        ("- open" in old_string and "- closed" in new_string)
    )

    if not is_closing:
        return False, None

    # Prüfe WORKLOG.md Timestamp
    worklog_path = project_root / "WORKLOG.md"

    if not worklog_path.exists():
        return True, """
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 FEATURE-CLOSE BLOCKIERT - WORKLOG.md FEHLT!
╚══════════════════════════════════════════════════════════════════════════╝

Du versuchst eine Phase als "closed" zu markieren, aber WORKLOG.md existiert nicht!

⚠️  PFLICHT: Dokumentiere die Implementierung in WORKLOG.md BEVOR du abschließt!

═══════════════════════════════════════════════════════════════════════════

📋 WORKLOG-Eintrag erstellen:

### YYYY-MM-DD - [Feature-Name]
- **Was wurde gebaut**: [Kurze Beschreibung]
- **Technische Änderungen**:
  - [Package/Datei]: [Was geändert]
  - Neue Dependencies: [falls vorhanden]
- **Architektur-Entscheidungen**: [ADR-Verweis oder "Keine"]

═══════════════════════════════════════════════════════════════════════════
"""

    # Prüfe ob WORKLOG kürzlich aktualisiert wurde
    mtime = datetime.fromtimestamp(worklog_path.stat().st_mtime)
    age_minutes = (datetime.now() - mtime).total_seconds() / 60

    # Grace Period aus Config (default: 30 Minuten)
    grace_minutes = rules.get("preToolUse", {}).get("worklog_update_grace_minutes", 30)

    if age_minutes > grace_minutes:
        return True, f"""
╔══════════════════════════════════════════════════════════════════════════╗
║  🚫 FEATURE-CLOSE BLOCKIERT - WORKLOG.md NICHT AKTUALISIERT!
╚══════════════════════════════════════════════════════════════════════════╝

Du versuchst eine Phase als "closed" zu markieren, aber WORKLOG.md wurde
nicht aktualisiert!

📊 Status:
   WORKLOG.md zuletzt geändert: vor {int(age_minutes)} Minuten
   Grace Period: {grace_minutes} Minuten

⚠️  PFLICHT: Dokumentiere die Implementierung in WORKLOG.md BEVOR du abschließt!

═══════════════════════════════════════════════════════════════════════════

📋 WORKLOG-Eintrag hinzufügen:

### {datetime.now().strftime('%Y-%m-%d')} - [Feature-Name]
- **Was wurde gebaut**: [Kurze Beschreibung]
- **Technische Änderungen**:
  - [Package/Datei]: [Was geändert]
  - Neue Dependencies: [falls vorhanden]
- **Architektur-Entscheidungen**: [ADR-Verweis oder "Keine"]

═══════════════════════════════════════════════════════════════════════════

📚 Nach WORKLOG-Update kannst du die Phase als "closed" markieren.

═══════════════════════════════════════════════════════════════════════════
"""

    return False, None


def check_adr_on_feature_close(tool_input, project_root, rules):
    """Prüft ob ADR aktualisiert wurde bei Feature-Close"""
    file_path = tool_input.get("file_path", "")
    new_string = tool_input.get("new_string", "")
    old_string = tool_input.get("old_string", "")

    # Nur für ROADMAP.md relevant
    if not file_path.endswith("ROADMAP.md"):
        return False, None

    # Nur wenn Feature → closed (Status-Wechsel)
    is_closing = (
        ("in-progress" in old_string.lower() and "closed" in new_string.lower()) or
        ("– open" in old_string and "– closed" in new_string)
    )

    if not is_closing:
        return False, None

    # Prüfe ADR-Keywords im Feature-Text
    adr_keywords = rules.get("preToolUse", {}).get("keywords_requiring_adr", [])
    detected = [kw for kw in adr_keywords if kw.lower() in new_string.lower()]

    if not detected:
        return False, None

    # ADR-Template.md Timestamp prüfen
    adr_path = project_root / "ADR-Template.md"
    if not adr_path.exists():
        return True, f"⚠️ ADR-Template.md nicht gefunden!\n\nErkannte Keywords: {', '.join(detected)}\n\n→ Erstelle ADR für diese Architektur-Entscheidungen!"

    mtime = datetime.fromtimestamp(adr_path.stat().st_mtime)
    age_min = (datetime.now() - mtime).total_seconds() / 60
    grace_minutes = rules.get("preToolUse", {}).get("adr_update_grace_minutes", 30)

    if age_min > grace_minutes:
        return True, (
            f"⚠️ ADR-Template.md nicht aktualisiert!\n\n"
            f"Zuletzt geändert: vor {int(age_min)} Minuten\n"
            f"Grace Period: {grace_minutes} Minuten\n\n"
            f"Erkannte Architektur-Keywords im Feature:\n"
            f"  {', '.join(detected)}\n\n"
            f"→ Dokumentiere diese Entscheidungen in ADR-Template.md vor Feature-Close!"
        )

    return False, None

def check_worklog_freshness(project_root, rules):
    """Prüft ob WORKLOG.md kürzlich aktualisiert wurde"""
    worklog_path = project_root / "WORKLOG.md"

    if not worklog_path.exists():
        return True, None  # Kein Block wenn WORKLOG nicht existiert (initial)

    threshold_hours = rules.get("require_worklog_update_within_hours", 2)

    # Prüfe letztes Änderungsdatum
    mtime = datetime.fromtimestamp(worklog_path.stat().st_mtime)
    age_hours = (datetime.now() - mtime).total_seconds() / 3600

    if age_hours > threshold_hours:
        return False, f"WORKLOG.md wurde seit {age_hours:.1f}h nicht aktualisiert (Threshold: {threshold_hours}h)"

    return True, None

def deny_tool_use(reason):
    """Blockiert Tool-Nutzung mit Fehlertext"""
    output = {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason
        }
    }
    print(json.dumps(output))
    sys.exit(0)

def allow_tool_use():
    """Erlaubt Tool-Nutzung"""
    output = {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "allow"
        }
    }
    print(json.dumps(output))
    sys.exit(0)


def check_and_advance_planning_stage(tool_name, tool_input, project_root):
    """
    Prüft ob ein Stage-Wechsel nötig ist basierend auf der Aktion.

    Automatische Stage-Transitions:
    - Plan mit "Status: APPROVED" geschrieben → PLAN_APPROVED
    - Plan-Datei erstellt → PLAN_REVIEW (wenn noch nicht dort)
    """
    state = read_planning_state(project_root)
    if not state:
        return

    current_stage = state.get("stage")
    file_path = tool_input.get("file_path", "")
    content = tool_input.get("content", "") or tool_input.get("new_string", "")

    # Prüfe ob Plan-Datei geschrieben wird
    is_plan_file = ".claude/plans/" in file_path and file_path.endswith(".md")
    is_template = "TEMPLATE.md" in file_path

    if is_plan_file and not is_template and tool_name in ["Write", "Edit"]:
        # Prüfe auf Approval-Marker
        if "Status: APPROVED" in content or "**Status**: `APPROVED`" in content:
            # Prüfe erst ob Pflichtfragen erfüllt sind
            is_valid, filled_count, _ = check_plan_questions_filled(content)

            if is_valid:
                # Stage auf PLAN_APPROVED setzen
                state["stage"] = "PLAN_APPROVED"
                state["approved_at"] = datetime.now().isoformat()
                state["plan_file"] = file_path
                write_planning_state(project_root, state)
                sys.stderr.write(f"\n🛑 PLAN APPROVED! Stage → PLAN_APPROVED. Session wird beendet.\n\n")
            else:
                sys.stderr.write(f"\n⚠️ Plan hat nur {filled_count}/5 Pflichtfragen. Mindestens 3 nötig für Approval.\n\n")

        # Plan erstellt aber nicht approved → PLAN_REVIEW
        elif current_stage == "PLANNING_DESIGN":
            state["stage"] = "PLAN_REVIEW"
            state["plan_file"] = file_path
            write_planning_state(project_root, state)
            sys.stderr.write(f"\n📋 Plan erstellt! Stage → PLAN_REVIEW. Warte auf User-Feedback.\n\n")

def main():
    """Main Hook-Logik"""
    try:
        # Lese Input von Claude Code
        input_data = json.loads(sys.stdin.read())

        # Hole Tool-Details
        tool_name = input_data.get("tool_name", "")
        tool_input = input_data.get("tool_input", {})

        # Nur für Edit/Write relevant
        if tool_name not in ["Edit", "Write"]:
            allow_tool_use()
            return

        # Hole File-Path und Content
        file_path = tool_input.get("file_path", "")
        content = tool_input.get("content", "") or tool_input.get("new_string", "")

        # Projekt-Root
        project_root = get_project_root()

        # Lade Regeln
        rules = load_enforcement_rules(project_root)

        # --- REGEL -1: Planning-Stage Restrictions (5-Stufen System) ---
        # WICHTIG: Diese Regel MUSS zuerst laufen!
        # - PLANNING_QUESTIONS: Nur Read
        # - PLANNING_DESIGN: Read + Plan schreiben
        # - PLAN_REVIEW: Read + Plan editieren
        # - PLAN_APPROVED: ALLES blockiert (HARD STOP!)
        planning_blocked, planning_msg = check_planning_stage_restrictions(tool_name, tool_input, project_root, rules)
        if planning_blocked:
            deny_tool_use(planning_msg)
            return

        # Erkenne Modus (Setup vs. Feature)
        mode = detect_mode(project_root)

        # --- REGEL 0a: ROADMAP/WORKLOG-Erstellung ohne User-Approval ---
        # WICHTIG: Diese Regel MUSS zuerst laufen!
        needs_approval_create, approval_create_msg = check_roadmap_worklog_creation(tool_name, tool_input, project_root, mode)
        if needs_approval_create:
            deny_tool_use(approval_create_msg)
            return

        # --- REGEL 0b: User-Approval für Feature/Setup-Abschluss erforderlich ---
        needs_approval, approval_msg = check_user_approval_required(tool_input, project_root, mode)
        if needs_approval:
            deny_tool_use(approval_msg)
            return

        # --- REGEL 0c: ADR-Update bei Feature-Close prüfen ---
        if "ROADMAP.md" in file_path:
            needs_adr_update, adr_msg = check_adr_on_feature_close(tool_input, project_root, rules)
            if needs_adr_update:
                # Warnung ausgeben, aber nicht blockieren (nur informativ)
                sys.stderr.write(f"\n{adr_msg}\n\n")

        # --- REGEL 0d: WORKLOG-Update bei Feature-Close ERZWINGEN ---
        # BLOCKING: Feature kann NICHT geschlossen werden ohne WORKLOG-Eintrag!
        if "ROADMAP.md" in file_path:
            needs_worklog, worklog_msg = check_worklog_update_on_feature_close(tool_input, project_root, rules)
            if needs_worklog:
                deny_tool_use(worklog_msg)
                return

        # --- REGEL 1: Source-Code Edit ohne aktiven ROADMAP Task ---
        # MODE-AWARE: Setup-Modus überspringt Task-Check
        if is_source_code_file(file_path, rules):
            # Setup-Modus: Skip Active Task Check!
            if mode == "SETUP_MODE":
                pretool_rules = rules.get("preToolUse", {})
                setup_mode_rules = pretool_rules.get("setup_mode", {})

                if setup_mode_rules.get("skip_active_task_check", True):
                    # Im Setup-Modus wird Task-Check übersprungen
                    # ADR-Check läuft aber weiter (siehe Regel 2)
                    pass  # Kein Block! Erlauben dass Code editiert wird
                else:
                    # Falls User explizit aktiviert hat (unüblich)
                    has_task, error_msg = has_active_roadmap_task(project_root)
                    if not has_task:
                        deny_tool_use(
                            f"🚫 Code-Änderung blockiert (Setup-Modus mit aktiviertem Task-Check)!\n\n"
                            f"Grund: {error_msg}\n\n"
                            f"Siehe: enforcement-rules.json (setup_mode.skip_active_task_check)"
                        )
                        return

            # Feature-Modus: Strikte Task-Prüfung
            else:
                if rules.get("block_code_edit_without_active_task", True):
                    has_task, error_msg = has_active_roadmap_task(project_root)

                    if not has_task:
                        deny_tool_use(
                            f"🚫 Code-Änderung blockiert (Feature-Modus)!\n\n"
                            f"Grund: {error_msg}\n\n"
                            f"Aktion erforderlich:\n"
                            f"1. Öffne ROADMAP.md\n"
                            f"2. Erstelle neue Phase mit Status 'in-progress' ODER\n"
                            f"3. Setze existierenden Task auf 'in-progress'\n\n"
                            f"Danach kannst du Code editieren.\n\n"
                            f"Siehe: .claude/rules/CORE-WORKFLOW.md"
                        )
                        return

        # --- REGEL 2: Architektur-Änderung ohne ADR ---
        # Gilt für BEIDE Modi (Setup + Feature)
        # Setup-Modus: still_check_adr: true (Architektur-Entscheidungen dokumentieren!)
        # Feature-Modus: strict_adr_check: true (Architektur-Entscheidungen dokumentieren!)
        requires_adr, keyword = check_adr_requirement(content, rules)

        if requires_adr:
            # Prüfe ob ADR-Template.md kürzlich aktualisiert wurde
            adr_path = project_root / "ADR-Template.md"

            if adr_path.exists():
                mtime = datetime.fromtimestamp(adr_path.stat().st_mtime)
                age_minutes = (datetime.now() - mtime).total_seconds() / 60

                # Wenn ADR älter als 10 Minuten → wahrscheinlich vergessen
                if age_minutes > 10:
                    deny_tool_use(
                        f"🚫 Architektur-Änderung blockiert!\n\n"
                        f"Erkanntes Keyword: '{keyword}'\n\n"
                        f"Aktion erforderlich:\n"
                        f"1. Öffne ADR-Template.md\n"
                        f"2. Erstelle neuen ADR-Eintrag für diese Entscheidung\n"
                        f"3. Dokumentiere Kontext, Entscheidung, Konsequenzen\n\n"
                        f"Danach kannst du die Änderung vornehmen.\n\n"
                        f"Siehe: .claude/rules/CORE-WORKFLOW.md (ADR-Pflicht)"
                    )
                    return

        # --- REGEL 3: Viele Code-Änderungen ohne WORKLOG Update (Warning nur) ---
        # Diese Regel ist informativ, blockiert nicht
        # Wird über PostToolUse Hook besser gehandhabt

        # --- Planning-Stage Advancement ---
        # Prüfe ob Stage-Wechsel nötig ist (z.B. Plan approved)
        check_and_advance_planning_stage(tool_name, tool_input, project_root)

        # Alle Checks bestanden
        allow_tool_use()

    except Exception as e:
        # Bei Fehler: Erlauben (Hook soll nicht KI blockieren bei technischen Problemen)
        sys.stderr.write(f"Hook-Fehler (erlaubt): {str(e)}\n")
        allow_tool_use()

if __name__ == "__main__":
    main()
