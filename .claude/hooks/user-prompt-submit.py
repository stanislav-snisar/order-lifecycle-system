#!/usr/bin/env python3
"""
UserPromptSubmit Hook - Auto-Inject Regelwerk in KI-Prompt

Läuft automatisch vor jedem User-Prompt.
Zweck: Stellt sicher dass KI immer Regelwerk-Kontext hat.
"""

import json
import sys
import os
from pathlib import Path
from datetime import datetime, timedelta

# =============================================================================
# PLANNING STATE MANAGEMENT (5-Stufen System)
# =============================================================================
# Stages: PLANNING_QUESTIONS -> PLANNING_DESIGN -> PLAN_REVIEW -> PLAN_APPROVED
# Nach PLAN_APPROVED: Session muss enden (HARD STOP)
# =============================================================================

PLANNING_STAGES = ["PLANNING_QUESTIONS", "PLANNING_DESIGN", "PLAN_REVIEW", "PLAN_APPROVED"]


def read_planning_state(project_root):
    """
    Liest den Planning-State aus planning-state.json

    Returns: dict mit State-Daten oder None wenn keine State-Datei existiert
    """
    state_file = project_root / ".claude/state/planning-state.json"

    if not state_file.exists():
        # Fallback: Prüfe alte planning-active.txt für Migration
        old_state = project_root / ".claude/state/planning-active.txt"
        if old_state.exists():
            # Migration: Konvertiere alte State-Datei zu neuem Format
            try:
                content = old_state.read_text(encoding='utf-8')
                feature_match = None
                started_match = None
                for line in content.split('\n'):
                    if line.startswith('feature:'):
                        feature_match = line.split(':', 1)[1].strip()
                    elif line.startswith('started:'):
                        started_match = line.split(':', 1)[1].strip()

                # Erstelle neuen State im JSON-Format
                new_state = {
                    "feature": feature_match or "unnamed-feature",
                    "started": started_match or datetime.now().isoformat(),
                    "stage": "PLANNING_QUESTIONS",  # Start bei Fragen
                    "questions_answered": 0,
                    "plan_file": None,
                    "approved_at": None
                }
                write_planning_state(project_root, new_state)
                # Lösche alte State-Datei
                old_state.unlink()
                return new_state
            except Exception:
                pass
        return None

    try:
        with open(state_file, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return None


def write_planning_state(project_root, state_data):
    """
    Schreibt den Planning-State in planning-state.json

    Args:
        project_root: Pfad zum Projekt-Root
        state_data: dict mit State-Daten
    """
    state_dir = project_root / ".claude/state"
    state_file = state_dir / "planning-state.json"

    try:
        state_dir.mkdir(parents=True, exist_ok=True)
        with open(state_file, 'w', encoding='utf-8') as f:
            json.dump(state_data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        sys.stderr.write(f"Fehler beim Schreiben des Planning-State: {e}\n")


def delete_planning_state(project_root):
    """Löscht die Planning-State Datei (für Implementation-Start)"""
    state_file = project_root / ".claude/state/planning-state.json"
    old_state = project_root / ".claude/state/planning-active.txt"

    try:
        if state_file.exists():
            state_file.unlink()
        if old_state.exists():
            old_state.unlink()
    except Exception:
        pass


def advance_planning_stage(project_root, new_stage):
    """
    Setzt den Planning-Stage auf einen neuen Wert

    Args:
        project_root: Pfad zum Projekt-Root
        new_stage: Neuer Stage (muss in PLANNING_STAGES sein)
    """
    if new_stage not in PLANNING_STAGES:
        return

    state = read_planning_state(project_root)
    if state:
        state["stage"] = new_stage
        if new_stage == "PLAN_APPROVED":
            state["approved_at"] = datetime.now().isoformat()
        write_planning_state(project_root, state)

def get_project_root():
    """Findet Projekt-Root (3 Ebenen höher von .claude/hooks/)"""
    return Path(__file__).parent.parent.parent.resolve()

def check_roadmap_status(project_root):
    """Prüft ob ROADMAP.md existiert und aktuelle Phase hat"""
    roadmap_path = project_root / "ROADMAP.md"

    if not roadmap_path.exists():
        return {
            "exists": False,
            "warning": "⚠️ ROADMAP.md nicht gefunden! Erstelle sie für Feature-Tracking."
        }

    content = roadmap_path.read_text(encoding='utf-8')

    # Prüfe ob es eine "in-progress" Phase gibt
    has_active_phase = "in-progress" in content.lower()

    if not has_active_phase:
        return {
            "exists": True,
            "warning": "⚠️ Keine aktive Phase in ROADMAP.md! Starte neue Phase bevor du implementierst."
        }

    return {
        "exists": True,
        "active": True,
        "info": "✅ ROADMAP.md hat aktive Phase"
    }

def check_worklog_update(project_root, hours_threshold=2):
    """Prüft ob WORKLOG.md kürzlich aktualisiert wurde"""
    worklog_path = project_root / "WORKLOG.md"

    if not worklog_path.exists():
        return {
            "exists": False,
            "warning": "⚠️ WORKLOG.md nicht gefunden!"
        }

    # Prüfe letztes Änderungsdatum
    mtime = datetime.fromtimestamp(worklog_path.stat().st_mtime)
    age_hours = (datetime.now() - mtime).total_seconds() / 3600

    if age_hours > hours_threshold:
        return {
            "exists": True,
            "stale": True,
            "info": f"ℹ️ WORKLOG.md wurde seit {age_hours:.1f}h nicht aktualisiert"
        }

    return {
        "exists": True,
        "fresh": True,
        "info": "✅ WORKLOG.md ist aktuell"
    }


def archive_old_worklog_entries(project_root, rules):
    """
    Archiviert alte WORKLOG-Einträge automatisch.

    WICHTIG:
    - NUR Einträge in "## Implemented:" zählen (Format: ### YYYY-MM-DD - Title)
    - "## Next:" wird KOMPLETT ignoriert (bleibt immer in WORKLOG.md)
    - Template-Einträge (ohne Datum-Pattern) werden übersprungen

    Returns: dict mit archived_count, kept_count, info (oder None wenn keine Archivierung nötig)
    """
    import re

    # Konfiguration aus enforcement-rules.json
    archiving_config = rules.get("preToolUse", {}).get("worklog_archiving", {})
    if not archiving_config.get("enabled", True):
        return None

    max_entries = archiving_config.get("max_entries", 10)
    archive_file = archiving_config.get("archive_file", "WORKLOG-ARCHIVED.md")

    worklog_path = project_root / "WORKLOG.md"
    archive_path = project_root / archive_file

    if not worklog_path.exists():
        return None

    # 1. WORKLOG.md lesen
    content = worklog_path.read_text(encoding='utf-8')

    # 2. "## Implemented:" Sektion finden (OHNE "## Next:")
    # Pattern: Alles von "## Implemented:" bis "## Next:" oder Ende
    implemented_match = re.search(r'(## Implemented:.*?)(?=\n## Next:|\Z)', content, re.DOTALL)
    if not implemented_match:
        return None

    implemented_section = implemented_match.group(1)
    implemented_start = implemented_match.start()
    implemented_end = implemented_match.end()

    # Header und Next-Sektion extrahieren
    header = content[:implemented_start]  # Alles vor "## Implemented:"
    next_section = content[implemented_end:]  # "## Next:" und danach (oder leer)

    # 3. Einträge parsen (### YYYY-MM-DD - Title)
    # Pattern: ### gefolgt von Datum im Format YYYY-MM-DD - Titel
    entry_pattern = r'^### \d{4}-\d{2}-\d{2} - .+'
    lines = implemented_section.split('\n')

    entries = []  # Liste von (start_index, entry_content)
    current_entry_start = None
    current_entry_lines = []

    for i, line in enumerate(lines):
        if re.match(entry_pattern, line):
            # Neuer Eintrag gefunden
            if current_entry_start is not None:
                # Vorherigen Eintrag speichern
                entries.append('\n'.join(current_entry_lines))
            current_entry_start = i
            current_entry_lines = [line]
        elif current_entry_start is not None:
            # Zeile gehört zum aktuellen Eintrag
            # Stoppe bei neuem ## Header (aber nicht bei ### Subheadings)
            if line.strip().startswith('##') and not line.strip().startswith('###'):
                # Vorherigen Eintrag speichern
                entries.append('\n'.join(current_entry_lines))
                current_entry_start = None
                current_entry_lines = []
            else:
                current_entry_lines.append(line)

    # Letzten Eintrag speichern
    if current_entry_start is not None and current_entry_lines:
        entries.append('\n'.join(current_entry_lines))

    # 4. Prüfen ob Archivierung nötig
    if len(entries) <= max_entries:
        return None  # Keine Archivierung nötig

    # 5. Einträge aufteilen
    entries_to_keep = entries[:max_entries]  # Neueste (oben in Datei)
    entries_to_archive = entries[max_entries:]  # Älteste

    # 6. Archiv aktualisieren
    if archive_path.exists():
        archive_content = archive_path.read_text(encoding='utf-8')
    else:
        # Archiv-Datei erstellen mit Header
        archive_content = """# Worklog Archive

Archivierte Einträge aus WORKLOG.md.
**Diese Datei wird NUR bei expliziter Anfrage zu älteren Änderungen gelesen.**

---

## Archivierte Einträge

"""

    # Neue Einträge oben einfügen (nach "## Archivierte Einträge")
    marker = "## Archivierte Einträge"
    if marker in archive_content:
        marker_pos = archive_content.find(marker) + len(marker)
        # Finde nächste Zeile nach Marker
        next_newline = archive_content.find('\n', marker_pos)
        if next_newline == -1:
            next_newline = len(archive_content)

        archive_content = (
            archive_content[:next_newline + 1] +
            '\n' +
            '\n\n'.join(entries_to_archive) +
            '\n\n' +
            archive_content[next_newline + 1:]
        )
    else:
        # Kein Marker gefunden, ans Ende anhängen
        archive_content += '\n\n' + '\n\n'.join(entries_to_archive)

    # Archiv speichern
    archive_path.write_text(archive_content, encoding='utf-8')

    # 7. WORKLOG.md neu schreiben
    new_implemented = "## Implemented:\n\n" + '\n\n'.join(entries_to_keep)

    new_worklog = header + new_implemented + next_section
    worklog_path.write_text(new_worklog, encoding='utf-8')

    return {
        "archived_count": len(entries_to_archive),
        "kept_count": len(entries_to_keep),
        "info": f"📦 {len(entries_to_archive)} alte WORKLOG-Einträge nach {archive_file} archiviert"
    }

def load_enforcement_rules(project_root):
    """Lädt Enforcement-Regeln"""
    rules_path = project_root / ".claude" / "rules" / "enforcement-rules.json"

    if not rules_path.exists():
        # Defaults wenn keine Konfiguration existiert
        return {
            "inject_rules_on_prompt": True,
            "worklog_stale_hours": 2,
            "setup_mode_keywords": ["/setup", "neue app", "initial setup"]
        }

    with open(rules_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def detect_planning_stage(project_root, user_prompt, rules):
    """
    Erkennt den aktuellen Planning-Stage (5-Stufen System).

    Returns: dict mit:
        - 'stage': Aktueller Stage oder None
        - 'blocked_reason': Falls blockiert (z.B. Setup nicht fertig)
        - 'state': Vollständiger State oder None
    """
    import re

    # Check 1: /plan Command im Prompt? → Neue Planning-Session starten
    if '/plan' in user_prompt.lower():
        # WICHTIG: Prüfe zuerst ob Setup abgeschlossen ist!
        mode = detect_mode(project_root, user_prompt, rules)
        if mode == "SETUP_MODE":
            # Setup noch nicht fertig → /plan nicht erlauben
            return {
                'stage': None,
                'blocked_reason': 'SETUP_NOT_COMPLETE',
                'state': None
            }

        # Feature-Modus → Planning erlauben
        # Extrahiere Feature-Name falls angegeben
        match = re.search(r'/plan\s+(\S+)', user_prompt, re.IGNORECASE)
        feature_name = match.group(1) if match else "unnamed-feature"

        # Neue State-Datei erstellen (JSON-Format)
        new_state = {
            "feature": feature_name,
            "started": datetime.now().isoformat(),
            "stage": "PLANNING_QUESTIONS",  # Start bei Fragen!
            "questions_answered": 0,
            "plan_file": None,
            "approved_at": None
        }
        write_planning_state(project_root, new_state)

        return {
            'stage': "PLANNING_QUESTIONS",
            'blocked_reason': None,
            'state': new_state
        }

    # Check 2: Existierende State-Datei prüfen
    state = read_planning_state(project_root)
    if state:
        current_stage = state.get("stage", "PLANNING_QUESTIONS")
        return {
            'stage': current_stage,
            'blocked_reason': None,
            'state': state
        }

    # Kein Planning-Mode aktiv
    return {
        'stage': None,
        'blocked_reason': None,
        'state': None
    }


# Backwards-Compatibility Wrapper
def detect_planning_mode(project_root, user_prompt, rules):
    """
    DEPRECATED: Nutze detect_planning_stage() stattdessen.
    Wrapper für Backwards-Compatibility.
    """
    result = detect_planning_stage(project_root, user_prompt, rules)

    if result['blocked_reason'] == 'SETUP_NOT_COMPLETE':
        return "PLANNING_BLOCKED_SETUP"
    elif result['stage']:
        return "PLANNING_MODE"
    return None


def detect_mode(project_root, user_prompt, rules):
    """Erkennt ob Setup-Modus oder Feature-Modus"""
    import re

    # Check 1: /setup Command oder Setup-Keywords im Prompt?
    setup_keywords = rules.get("setup_mode_keywords", ["/setup", "neue app", "initial setup"])
    prompt_lower = user_prompt.lower()

    for keyword in setup_keywords:
        if keyword.lower() in prompt_lower:
            return "SETUP_MODE"

    # Check 2: ROADMAP.md Status
    roadmap = project_root / "ROADMAP.md"

    # Kein ROADMAP = Setup-Modus
    if not roadmap.exists():
        return "SETUP_MODE"

    content = roadmap.read_text(encoding='utf-8')

    # Check 2a: Setup Phase X – in-progress? → Setup-Modus (Multi-Phase Setup)
    if re.search(r'Setup Phase \d+.*?in-progress', content, re.IGNORECASE):
        return "SETUP_MODE"

    # Check 2b: Feature 0 oder Setup Phase closed? → Feature-Modus
    # Prüfe ob Feature 0 ODER letzte Setup Phase closed ist
    if "Feature 0" in content or "Setup Phase" in content:
        lines = content.split('\n')
        for i, line in enumerate(lines):
            # Feature 0 closed?
            if "Feature 0" in line or "feature 0" in line.lower():
                context = ' '.join(lines[i:min(i+3, len(lines))]).lower()
                if "closed" in context:
                    return "FEATURE_MODE"
            # Setup Phase 5 (letzte) closed? → Feature-Modus
            if "Setup Phase 5" in line or "setup phase 5" in line.lower():
                context = ' '.join(lines[i:min(i+3, len(lines))]).lower()
                if "closed" in context:
                    return "FEATURE_MODE"

        # Feature 0 / Setup Phase gefunden aber nicht closed
        return "SETUP_MODE"

    # ROADMAP existiert aber kein Feature 0 / Setup Phase = Setup-Modus
    return "SETUP_MODE"


def detect_setup_phase(project_root):
    """
    Erkennt aktuelle Setup-Phase aus ROADMAP.md
    Returns: 'WIZARD' | 'SETUP_PHASE_X' | 'SETUP_PHASE_X_PENDING' | 'SETUP_COMPLETE'
    """
    import re

    roadmap = project_root / "ROADMAP.md"

    # Keine ROADMAP = Wizard-Phase (Setup noch nicht gestartet)
    if not roadmap.exists():
        return "WIZARD"

    content = roadmap.read_text(encoding='utf-8')

    # Check 1: Aktive Phase? (in-progress)
    match = re.search(r'Setup Phase (\d+).*?in-progress', content, re.IGNORECASE)
    if match:
        return f"SETUP_PHASE_{match.group(1)}"

    # Check 2: Feature 0 aktiv? (einfaches Setup)
    if re.search(r'Feature 0.*?in-progress', content, re.IGNORECASE):
        return "FEATURE_0"

    # Check 3: Setup komplett? (Feature 0 oder Setup Phase 5 closed)
    if re.search(r'(Feature 0|Setup Phase 5).*?closed', content, re.IGNORECASE):
        return "SETUP_COMPLETE"

    # Check 4: Finde höchste closed Phase und nächste pending Phase
    # (Verbesserte Logik: prüft ALLE Phasen, nicht nur Phase 1)
    highest_closed = 0
    for i in range(5, 0, -1):  # 5 -> 1 (von hinten nach vorne)
        if re.search(rf'Setup Phase {i}.*?closed', content, re.IGNORECASE):
            highest_closed = i
            break

    if highest_closed > 0:
        next_phase = highest_closed + 1
        if next_phase <= 5:
            # Prüfe ob nächste Phase existiert (open oder nicht gestartet)
            if re.search(rf'Setup Phase {next_phase}', content, re.IGNORECASE):
                return f"SETUP_PHASE_{next_phase}_PENDING"

    # Check 5: ROADMAP existiert mit Setup-Phasen aber keine aktiv/closed
    # → Wahrscheinlich Phase 1 noch nicht gestartet (direkt nach Wizard)
    if re.search(r'Setup Phase \d+', content, re.IGNORECASE):
        # Finde erste open/pending Phase
        for i in range(1, 6):
            if re.search(rf'Setup Phase {i}.*?open', content, re.IGNORECASE):
                return f"SETUP_PHASE_{i}_PENDING"
            # Auch ohne "open" Status (falls nur Phasen-Header existiert)
            if re.search(rf'Setup Phase {i}[^0-9]', content, re.IGNORECASE):
                # Prüfe ob nicht closed
                if not re.search(rf'Setup Phase {i}.*?closed', content, re.IGNORECASE):
                    return f"SETUP_PHASE_{i}_PENDING"

    # Fallback: ROADMAP existiert aber kein Setup-Phase Format erkannt
    return "WIZARD"


def get_wizard_questions():
    """Gibt Setup-Wizard Fragen als Injection-Text zurück"""
    return """
╔══════════════════════════════════════════════════════════════════════╗
║  📋 SETUP WIZARD - PROJEKT-KONFIGURATION
╚══════════════════════════════════════════════════════════════════════╝

Bitte beantworte diese Fragen für dein Projekt:

### 1. PROJEKT-SCOPE
Handelt es sich um ein Demo/Prototyp oder eine Produktiv-App?
- [ ] Demo/Prototyp (schnelle Entwicklung, minimale Tests)
- [ ] Produktiv-App (echte Nutzer, robuste Implementierung)

### 2. QUALITÄTSANSPRUCH
Welchen Qualitätsstandard erwartest du?
- [ ] Basic (funktioniert, minimale Doku)
- [ ] Standard (Tests für Hauptfunktionen, gute Doku)
- [ ] High (80%+ Test-Coverage, umfassende Doku, E2E-Tests)

### 3. INTERNATIONALISIERUNG (i18n)
Wird Mehrsprachigkeit benötigt?
- [ ] Nein
- [ ] Ja → Welche Sprachen? _______________

### 4. HOSTING & DEPLOYMENT
Wo soll die App laufen?
- [ ] Lokal (nur Entwicklung)
- [ ] Vercel
- [ ] AWS
- [ ] Andere: _______________

### 5. EINSATZKONTEXT
- Wer sind die Zielnutzer? _______________
- Wofür wird die App genutzt? _______________
- Wie viele User sind erwartet? _______________

### 6. APP-BESCHREIBUNG
Beschreibe die App:
- Welche Features soll sie haben?
- Welche Entities/Datenmodelle?
- Was ist die Hauptfunktion?

═══════════════════════════════════════════════════════════════════════

Nach deinen Antworten werde ich:
1. ADR-0001 in ADR-Template.md mit deiner Konfiguration erstellen
2. Komplexitäts-Analyse durchführen (du entscheidest: Einfach vs. Multi-Phase)
3. ROADMAP.md mit Setup-Phasen erstellen

⚠️ Diese Session endet nach der Wizard-Phase!
   Für jede weitere Phase startest du eine neue Session.
"""

def detect_validation_phase(project_root):
    """Prüft ob aktuelle Phase in Validation ist (alle Tasks ✅)"""
    roadmap_path = project_root / "ROADMAP.md"

    if not roadmap_path.exists():
        return False

    content = roadmap_path.read_text(encoding='utf-8')

    # Suche aktive Phase
    if "in-progress" not in content.lower():
        return False

    # Analysiere ob alle Tasks außer "Validation" schon ✅ sind
    lines = content.split('\n')
    in_active_phase = False
    task_count = 0
    completed_tasks = 0
    has_validation_task = False

    for line in lines:
        if "in-progress" in line.lower():
            in_active_phase = True
            continue

        if in_active_phase:
            if line.strip().startswith("- ✅"):
                completed_tasks += 1
                task_count += 1
            elif line.strip().startswith("- [ ]"):
                task_count += 1
                if "validation" in line.lower():
                    has_validation_task = True
            elif line.strip().startswith("###"):
                break  # Nächste Phase erreicht

    # Wenn fast alle Tasks ✅ und Validation noch offen → in Validation-Phase
    return task_count > 2 and completed_tasks >= (task_count - 1) and has_validation_task


def suggest_chrome_mcp_validation(project_root, in_validation, rules):
    """Schlägt Chrome MCP Validation vor wenn in Validation-Phase"""
    if not in_validation:
        return None

    # Prüfe ob MCP-Config aktiviert ist
    mcp_config = rules.get("preToolUse", {}).get("chrome_mcp_validation", {})
    if not mcp_config.get("enabled", True):
        return None

    # Prüfe ob .mcp.json existiert
    mcp_json = project_root / ".mcp.json"
    if not mcp_json.exists():
        return None

    return """
🌐 CHROME MCP VALIDATION VERFÜGBAR!

Vor dem User-Test empfehle ich automatisierte UI-Tests:

1. navigate_page → http://localhost:3000
2. take_snapshot (UI prüfen)
3. list_console_messages(types=["error"]) (Errors prüfen)
4. list_network_requests(resourceTypes=["fetch", "xhr"]) (API prüfen)
5. click/fill für CRUD-Test

Erst wenn alle Tests grün → User um Feedback bitten!

Siehe: .claude/rules/VALIDATION-RULES.md (Chrome MCP Sektion)
"""

def build_planning_blocked_injection():
    """Baut Injection wenn /plan im Setup-Modus aufgerufen wird"""
    lines = [
        "",
        "╔══════════════════════════════════════════════════════════════════════╗",
        "║  ⚠️  /plan IST NUR IM FEATURE-MODUS VERFÜGBAR!",
        "╚══════════════════════════════════════════════════════════════════════╝",
        "",
        "Du hast /plan aufgerufen, aber das Setup ist noch nicht abgeschlossen.",
        "",
        "📋 AKTUELLER STATUS: SETUP-MODUS",
        "",
        "Das Setup muss erst fertig sein, bevor du /plan nutzen kannst.",
        "Setup ist fertig wenn: Feature 0 = closed ODER Setup Phase 5 = closed",
        "",
        "═══════════════════════════════════════════════════════════════════════",
        "",
        "📋 WAS TUN?",
        "",
        "Option 1: Setup fortsetzen",
        "   → Nutze /setup um das Setup fortzuführen",
        "",
        "Option 2: Prüfe ROADMAP.md",
        "   → Ist Feature 0 oder Setup Phase 5 auf 'closed'?",
        "   → Falls nicht: Setup zuerst abschließen",
        "",
        "═══════════════════════════════════════════════════════════════════════",
        "",
        "Siehe: AGENT-SETUP.md für Setup-Workflow",
        ""
    ]
    return "\n".join(lines)


def load_plan_template(project_root):
    """Lädt das Plan-Template aus .claude/plans/TEMPLATE.md"""
    template_path = project_root / ".claude/plans/TEMPLATE.md"
    if template_path.exists():
        try:
            return template_path.read_text(encoding='utf-8')
        except Exception:
            pass
    return None


def build_planning_mode_injection(project_root, user_prompt, planning_result=None):
    """
    Baut Stage-spezifische Injection für Planning-Mode.

    Args:
        project_root: Projekt-Root Pfad
        user_prompt: User-Eingabe
        planning_result: Ergebnis von detect_planning_stage()
    """
    # Hole aktuellen Stage
    if planning_result is None:
        planning_result = detect_planning_stage(project_root, user_prompt, {})

    stage = planning_result.get('stage', 'PLANNING_QUESTIONS')
    state = planning_result.get('state', {})
    feature_name = state.get('feature', 'unnamed-feature') if state else 'unnamed-feature'

    lines = []

    # =========================================================================
    # STAGE: PLAN_APPROVED - HARD STOP!
    # =========================================================================
    if stage == "PLAN_APPROVED":
        lines = [
            "",
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  🛑 PLAN APPROVED - SESSION MUSS JETZT ENDEN!                        ║",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
            f"Feature: {feature_name}",
            f"Plan gespeichert: {state.get('plan_file', '.claude/plans/' + feature_name + '.md')}",
            f"Approved: {state.get('approved_at', 'Jetzt')}",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "❌ DIESE SESSION IST BEENDET!",
            "",
            "Du darfst in dieser Session NICHTS mehr tun.",
            "Alle Aktionen werden blockiert.",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "📋 NÄCHSTE SCHRITTE (für den User):",
            "",
            "1. Diese Session schließen (Exit/Quit)",
            "2. NEUE Claude Code Session starten",
            "3. In neuer Session sagen:",
            f"   'Implementiere {feature_name}' ODER",
            f"   'Lade Plan aus .claude/plans/{feature_name}.md'",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "Der Plan wird in der neuen Session automatisch erkannt.",
            "Die Implementation kann dann beginnen.",
            "",
            "🚫 VERBOTEN: Irgendwas in dieser Session tun",
            "✅ ERLAUBT: Session beenden",
            "",
        ]
        return "\n".join(lines)

    # =========================================================================
    # STAGE: PLANNING_QUESTIONS - Fragen stellen
    # =========================================================================
    if stage == "PLANNING_QUESTIONS":
        lines = [
            "",
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  📋 PLANNING-SESSION: PHASE 1 - FRAGEN STELLEN                       ║",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
            f"Feature: {feature_name}",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "🎯 ZIEL DIESER PHASE:",
            "   Stelle Fragen an den User um das Feature zu verstehen.",
            "   Du MUSST mindestens 3 Fragen stellen BEVOR du den Plan erstellst!",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "📋 PFLICHT-FRAGEN (stelle mindestens 3 davon!):",
            "",
            "1️⃣  SCOPE & EDGE CASES",
            "   - Was genau soll gebaut werden?",
            "   - Welche Edge Cases gibt es?",
            "   - Was ist NICHT Teil des Features?",
            "",
            "2️⃣  DATEN & ENTITIES",
            "   - Welche Daten/Entities sind betroffen?",
            "   - Gibt es neue Felder/Eigenschaften?",
            "   - Wie werden Daten persistiert?",
            "",
            "3️⃣  UI/UX DETAILS",
            "   - Wie soll es aussehen?",
            "   - Welche Interaktionen gibt es?",
            "   - Gibt es Design-Vorgaben?",
            "",
            "4️⃣  ABHÄNGIGKEITEN",
            "   - Was muss vorher existieren?",
            "   - Gibt es externe APIs/Services?",
            "   - Welche bestehenden Features sind betroffen?",
            "",
            "5️⃣  VALIDATION-KRITERIEN",
            "   - Woran erkennt man dass es funktioniert?",
            "   - Welche Tests sind nötig?",
            "   - Wie validiert der User das Feature?",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "✅ ERLAUBT:",
            "   - Dateien lesen (Code verstehen)",
            "   - Fragen stellen",
            "",
            "🚫 BLOCKIERT:",
            "   - Plan erstellen (erst nach Fragen!)",
            "   - Source-Code schreiben",
            "   - ROADMAP.md/WORKLOG.md ändern",
            "",
            "📌 NÄCHSTER SCHRITT:",
            "   Nach den Fragen sagst du: 'Ich erstelle jetzt den Plan'",
            "   → Stage wechselt zu PLANNING_DESIGN",
            "",
        ]
        return "\n".join(lines)

    # =========================================================================
    # STAGE: PLANNING_DESIGN - Plan erstellen
    # =========================================================================
    if stage == "PLANNING_DESIGN":
        # Lade Template
        template = load_plan_template(project_root)

        lines = [
            "",
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  📋 PLANNING-SESSION: PHASE 2 - PLAN ERSTELLEN                       ║",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
            f"Feature: {feature_name}",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "🎯 ZIEL DIESER PHASE:",
            "   Erstelle einen detaillierten Implementierungsplan.",
            "   NUTZE DAS TEMPLATE UNTEN EXAKT!",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "📋 PFLICHT: DOKUMENTIERE DIE FRAGEN!",
            "",
            "Füge im Plan einen Abschnitt hinzu:",
            "",
            "```markdown",
            "## Analysierte Fragen (PFLICHT)",
            "",
            "### 1. SCOPE & EDGE CASES",
            "**Frage**: [Die Frage die du gestellt hast]",
            "**Antwort**: [Was der User geantwortet hat]",
            "",
            "### 2. DATEN & ENTITIES",
            "**Frage**: [Die Frage die du gestellt hast]",
            "**Antwort**: [Was der User geantwortet hat]",
            "",
            "[... mindestens 3 von 5 Kategorien ausfüllen ...]",
            "```",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
        ]

        # Füge Template ein (wenn vorhanden)
        if template:
            lines.extend([
                "📄 PLAN-TEMPLATE (NUTZE DIESES EXAKT!):",
                "",
                "```markdown",
                template,
                "```",
                "",
            ])
        else:
            lines.extend([
                "⚠️  Template nicht gefunden! Erstelle Plan nach diesem Format:",
                "",
                "- Feature-Beschreibung",
                "- User-Anforderungen",
                "- Analysierte Fragen (PFLICHT!)",
                "- Architektur-Impact",
                "- Tasks (in Reihenfolge)",
                "- Validation-Kriterien",
                "",
            ])

        lines.extend([
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "✅ ERLAUBT:",
            "   - Dateien lesen",
            f"   - Plan schreiben in: .claude/plans/{feature_name}.md",
            "",
            "🚫 BLOCKIERT:",
            "   - Source-Code schreiben",
            "   - ROADMAP.md/WORKLOG.md ändern",
            "",
            "📌 NÄCHSTER SCHRITT:",
            "   Nach Plan-Erstellung: Präsentiere Plan dem User",
            "   → Stage wechselt zu PLAN_REVIEW",
            "",
        ])
        return "\n".join(lines)

    # =========================================================================
    # STAGE: PLAN_REVIEW - User-Review
    # =========================================================================
    if stage == "PLAN_REVIEW":
        lines = [
            "",
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  📋 PLANNING-SESSION: PHASE 3 - USER-REVIEW                          ║",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
            f"Feature: {feature_name}",
            f"Plan-Datei: {state.get('plan_file', '.claude/plans/' + feature_name + '.md')}",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "🎯 ZIEL DIESER PHASE:",
            "   Warte auf User-Feedback zum Plan.",
            "   Überarbeite bei Änderungswünschen.",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "📋 PRÄSENTIERE DEN PLAN SO:",
            "",
            "```",
            f"📋 IMPLEMENTATION PLAN: {feature_name}",
            "",
            "[Zusammenfassung: Was wird gebaut?]",
            "",
            "ANALYSIERTE FRAGEN:",
            "- Scope: [Zusammenfassung]",
            "- Daten: [Zusammenfassung]",
            "- UI/UX: [Zusammenfassung]",
            "",
            "TASKS:",
            "1. [Task 1]",
            "2. [Task 2]",
            "...",
            "",
            "VALIDATION:",
            "- [Wie testen wir?]",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "Bist du mit diesem Plan einverstanden?",
            "",
            "- Bei Änderungswünschen: Beschreibe was angepasst werden soll",
            "- Bei Zufriedenheit: Sage 'Plan ist gut' / 'Passt' / 'Los geht's'",
            "",
            "Ich speichere den Plan erst wenn du bestätigt hast.",
            "```",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "✅ ERLAUBT:",
            "   - Plan-Datei editieren (bei Änderungswünschen)",
            "   - Fragen beantworten",
            "",
            "🚫 BLOCKIERT:",
            "   - Source-Code schreiben",
            "   - ROADMAP.md/WORKLOG.md ändern",
            "",
            "📌 BEI USER-APPROVAL:",
            "   1. Setze 'Status: APPROVED' im Plan",
            "   2. → Stage wechselt zu PLAN_APPROVED",
            "   3. → Session wird beendet (HARD STOP)",
            "",
        ]
        return "\n".join(lines)

    # =========================================================================
    # FALLBACK: Allgemeine Planning-Injection
    # =========================================================================
    lines = [
        "",
        "╔══════════════════════════════════════════════════════════════════════╗",
        "║  📋 PLANNING-SESSION AKTIV                                           ║",
        "╚══════════════════════════════════════════════════════════════════════╝",
        "",
        f"Feature: {feature_name}",
        f"Stage: {stage}",
        "",
        "Siehe: .claude/commands/plan.md für Details",
        "",
    ]
    return "\n".join(lines)


def build_injection_context(project_root, rules, mode, user_prompt, archive_result=None):
    """Baut Kontext der in User-Prompt injiziert wird"""

    # Prüfungen durchführen
    roadmap_status = check_roadmap_status(project_root)
    worklog_status = check_worklog_update(project_root, rules.get("worklog_stale_hours", 2))
    in_validation = detect_validation_phase(project_root)

    # Baue Injection-Text
    lines = [
        "\n---",
        "🤖 AUTO-INJECTED CONTEXT (Hook: user-prompt-submit.py)",
        ""
    ]

    # Archivierungs-Info anzeigen (wenn archiviert wurde)
    if archive_result and archive_result.get("archived_count", 0) > 0:
        lines.append(archive_result["info"])
        lines.append("")

    # Modus anzeigen
    lines.append(f"🔧 MODUS: {mode}")
    lines.append("")

    # Chrome MCP Validation Suggestion (wenn in Validation-Phase)
    mcp_suggestion = suggest_chrome_mcp_validation(project_root, in_validation, rules)
    if mcp_suggestion:
        lines.append(mcp_suggestion)
        lines.append("")

    # Validation-Phase Warnung (für beide Modi)
    if in_validation:
        lines.extend([
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  ⚠️  VALIDATION-PHASE ERKANNT!",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
            "Es sieht so aus als wären fast alle Tasks erledigt.",
            "",
            "🚨 KRITISCH - DU DARFST NICHT EIGENSTÄNDIG ABSCHLIESSEN!",
            "",
            "PFLICHT-WORKFLOW (MANDATORY):",
            "",
            "1️⃣  Technische Validierungen durchführen",
            "   ✅ pnpm -r build",
            "   ✅ pnpm -r typecheck",
            "   ✅ pnpm test",
            "   ✅ Server-Start (API auf 3001)",
            "   ✅ Frontend-Start (auf 3000)",
            "   ✅ Manuelle Funktions-Tests",
            "   ✅ 🌐 Chrome MCP UI-Tests (wenn verfügbar)",
            "",
            "2️⃣  USER UM FEEDBACK BITTEN (NICHT ÜBERSPRINGEN!)",
            "",
            "   Du MUSST den User explizit fragen:",
            "",
            "   \"✅ Alle technischen Validierungen erfolgreich!",
            "",
            "   [Zusammenfassung der Implementierung]",
            "",
            "   🙋 BITTE TESTE DIE IMPLEMENTIERUNG:",
            "   1. Starte Backend: pnpm --filter @app/api dev",
            "   2. Starte Frontend: pnpm --filter @app/frontend dev",
            "   3. Öffne http://localhost:3000",
            "   4. Teste [konkrete Anweisungen]",
            "",
            "   ⚠️  Bist du mit der Implementierung zufrieden?",
            "",
            "   Ich warte auf deine Antwort bevor ich abschließe.\"",
            "",
            "3️⃣  WARTE auf User-Antwort!",
            "",
            "   User zufrieden → Du darfst ROADMAP.md auf \"closed\" setzen",
            "   User hat Änderungen → Implementiere, validiere, frage erneut",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "❌ VERBOTEN: Eigenständig als \"fertig\" markieren",
            "✅ ERLAUBT:  NUR nach expliziter User-Bestätigung abschließen",
            "",
            "═══════════════════════════════════════════════════════════════════════",
            "",
            "╔══════════════════════════════════════════════════════════════════════╗",
            "║  📤 NACH USER-APPROVAL: SESSION BEENDEN!                             ║",
            "╠══════════════════════════════════════════════════════════════════════╣",
            "║  Wenn User zufrieden:                                                ║",
            "║  1. Phase als 'closed' markieren                                     ║",
            "║  2. WORKLOG.md aktualisieren                                         ║",
            "║  3. User sagen: \"Starte neue Session für nächste Phase\"             ║",
            "║  4. Session beenden (KEINE weiteren Aktionen!)                       ║",
            "╚══════════════════════════════════════════════════════════════════════╝",
            "",
        ])

    # Mode-spezifische Injection
    if mode == "SETUP_MODE":
        # Erkenne aktuelle Setup-Phase
        setup_phase = detect_setup_phase(project_root)

        if setup_phase == "WIZARD":
            # Wizard-Phase: Fragen stellen
            lines.extend([
                "📋 SETUP-MODUS AKTIV (Wizard-Phase)",
                "",
                get_wizard_questions(),
                ""
            ])
        elif setup_phase.startswith("SETUP_PHASE_") and "_PENDING" in setup_phase:
            # Nächste Phase steht an (Wizard/vorherige Phase abgeschlossen!)
            phase_num = setup_phase.replace("SETUP_PHASE_", "").replace("_PENDING", "")
            prev_phase = int(phase_num) - 1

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
                "",
                "DEINE AUFGABEN:",
                f"1. Lies ROADMAP.md → Tasks für Phase {phase_num}",
                "2. Lies ADR-Template.md (ADR-0001) → Projekt-Kontext",
                f"3. Setze Phase {phase_num} auf 'in-progress'",
                "4. Implementiere die Tasks",
                "",
                "╔══════════════════════════════════════════════════════════════════════╗",
                f"║  ⚠️ DIESE SESSION IST NUR FÜR PHASE {phase_num}!                              ║",
                "║     Nach Abschluss → neue Session für nächste Phase                 ║",
                "╚══════════════════════════════════════════════════════════════════════╝",
                ""
            ])
        elif setup_phase.startswith("SETUP_PHASE_") or setup_phase == "FEATURE_0":
            # Aktive Setup-Phase
            phase_info = setup_phase.replace("SETUP_PHASE_", "Phase ").replace("FEATURE_0", "Feature 0")
            phase_num = setup_phase.replace("SETUP_PHASE_", "").replace("FEATURE_0", "0")
            next_phase_hint = f"Phase {int(phase_num) + 1}" if phase_num.isdigit() and int(phase_num) < 5 else "Feature-Modus"

            lines.extend([
                f"📋 SETUP-MODUS AKTIV ({phase_info})",
                "",
                "AUFGABEN DIESER SESSION:",
                "1. Lies ROADMAP.md für aktuelle Tasks",
                "2. Lies ADR-Template.md (ADR-0001) für Projekt-Kontext",
                "3. Implementiere NUR Tasks dieser Phase",
                "4. Validiere (build, typecheck, tests)",
                "5. Markiere Phase als 'closed' nach User-Approval",
                "",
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
                ""
            ])
        else:
            # Fallback: Alte Injection für Kompatibilität
            lines.extend([
                "📋 SETUP-MODUS AKTIV:",
                "1. Lies: AGENT-SETUP.md - Setup-Workflow",
                "2. Lies: ADR-Template.md - Architektur-Entscheidungen",
                "3. Lies: packages/*/README.md - Package-Spezifikationen",
                "",
                "⚠️ WICHTIG:",
                "- Setup ist ERST fertig wenn ALLE Validierungen ✅",
                ""
            ])
    else:
        # Feature-Modus: Strikte Enforcement

        # ROADMAP Status
        if not roadmap_status.get("exists"):
            lines.append(roadmap_status["warning"])
        elif not roadmap_status.get("active"):
            lines.append(roadmap_status["warning"])
        else:
            lines.append(roadmap_status["info"])

        # WORKLOG Status
        if not worklog_status.get("exists"):
            lines.append(worklog_status["warning"])
        elif worklog_status.get("stale"):
            lines.append(worklog_status["info"])
        else:
            lines.append(worklog_status["info"])

        # Regel-Referenzen
        lines.extend([
            "",
            "📋 FEATURE-MODUS AKTIV:",
            "1. Lies: AGENT-FEATURE.md - Feature-Workflow",
            "2. Lies: PROJECT-RULES.md - Regelwerk-Index",
            "3. Lies: ROADMAP.md - Aktuelle Phase",
            "4. Lies: WORKLOG.md - Historie",
            "5. Lies: ADR-Template.md - Architektur-Entscheidungen",
            "6. Lies: .claude/rules/CORE-WORKFLOW.md - Detaillierter Workflow",
            "7. Lies: .claude/rules/CODE-CONVENTIONS.md - Code-Patterns",
            "",
            "⚠️ WICHTIG:",
            "- Feature-basiert arbeiten (kleine, testbare Features)",
            "- ROADMAP.md nach jedem Task aktualisieren",
            "- WORKLOG.md nach Feature-Abschluss erweitern",
            "- Validation vor 'Feature fertig'",
            ""
        ])

        # --- ADR Auto-Load: Prüfe ADR-Keywords in ROADMAP ---
        adr_path = project_root / "ADR-Template.md"
        roadmap_path = project_root / "ROADMAP.md"

        if adr_path.exists():
            lines.extend([
                "",
                "📄 ARCHITEKTUR-REFERENZ:",
                "   Lies ADR-Template.md für aktuellen Tech-Stack und Entscheidungen",
                ""
            ])

        if roadmap_path.exists():
            try:
                roadmap_content = roadmap_path.read_text(encoding='utf-8')
                adr_keywords = rules.get("preToolUse", {}).get("keywords_requiring_adr", [])

                detected = [kw for kw in adr_keywords if kw.lower() in roadmap_content.lower()]

                if detected:
                    lines.extend([
                        "⚠️  ADR-KEYWORDS IN ROADMAP ERKANNT!",
                        f"   Keywords: {', '.join(detected)}",
                        "   → Erstelle ADR vor Implementation!",
                        ""
                    ])
            except Exception:
                pass  # Fehler ignorieren

    lines.extend(["---", ""])

    return "\n".join(lines)

def main():
    """Main Hook-Logik"""
    try:
        # Lese Input von Claude Code
        input_data = json.loads(sys.stdin.read())

        # Hole User-Prompt
        user_prompt = input_data.get("prompt", "")

        # Projekt-Root finden
        project_root = get_project_root()

        # Lade Enforcement-Regeln
        rules = load_enforcement_rules(project_root)

        # Injection nur wenn aktiviert
        if not rules.get("inject_rules_on_prompt", True):
            # Passthrough ohne Änderung
            output = {
                "hookSpecificOutput": {
                    "hookEventName": "UserPromptSubmit",
                    "modifiedPrompt": user_prompt
                }
            }
            print(json.dumps(output))
            sys.exit(0)

        # Prüfe zuerst auf Planning-Mode (neues 5-Stufen System)
        planning_result = detect_planning_stage(project_root, user_prompt, rules)

        if planning_result['blocked_reason'] == 'SETUP_NOT_COMPLETE':
            # /plan im Setup-Modus aufgerufen → Warnung
            injection = build_planning_blocked_injection()
        elif planning_result['stage']:
            # Planning-Session aktiv: Stage-spezifische Injection
            injection = build_planning_mode_injection(project_root, user_prompt, planning_result)
        else:
            # Erkenne Modus (Setup vs. Feature)
            mode = detect_mode(project_root, user_prompt, rules)

            # Automatische WORKLOG-Archivierung prüfen und durchführen
            archive_result = archive_old_worklog_entries(project_root, rules)

            # Baue Injection-Kontext (mode-spezifisch)
            injection = build_injection_context(project_root, rules, mode, user_prompt, archive_result)

        # Füge Injection an User-Prompt
        modified_prompt = user_prompt + injection

        # Output
        output = {
            "hookSpecificOutput": {
                "hookEventName": "UserPromptSubmit",
                "modifiedPrompt": modified_prompt
            }
        }

        print(json.dumps(output))
        sys.exit(0)

    except Exception as e:
        # Bei Fehler: Passthrough ohne Änderung
        # Hook soll nicht User blockieren
        sys.stderr.write(f"Hook-Fehler (ignoriert): {str(e)}\n")

        # Versuche trotzdem original Prompt durchzulassen
        try:
            input_data = json.loads(sys.stdin.read())
            output = {
                "hookSpecificOutput": {
                    "hookEventName": "UserPromptSubmit",
                    "modifiedPrompt": input_data.get("prompt", "")
                }
            }
            print(json.dumps(output))
        except:
            pass

        sys.exit(0)

if __name__ == "__main__":
    main()
