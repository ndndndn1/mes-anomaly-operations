"""Small, auditable factory triage agent over synthetic events.

No external model, API, or real factory data is required. The decision policy is
deliberately explicit so that the demo can show exactly why an action was chosen.
"""
from dataclasses import dataclass, asdict
from pathlib import Path
import argparse
import json


@dataclass(frozen=True)
class Event:
    event_id: str
    machine: str
    kind: str
    severity: int
    minute: int
    note: str


def load_events(path: Path) -> list[Event]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    events = [Event(**item) for item in raw]
    ids = [event.event_id for event in events]
    if len(ids) != len(set(ids)):
        raise ValueError("event IDs must be unique")
    if any(not 0 <= event.severity <= 5 for event in events):
        raise ValueError("severity must be 0..5")
    return events


def retrieve(events: list[Event], current: Event, window: int = 60) -> list[Event]:
    """Return earlier same-machine evidence in a bounded time window."""
    return sorted(
        [event for event in events if event.machine == current.machine
         and event.event_id != current.event_id
         and 0 <= current.minute - event.minute <= window],
        key=lambda event: (event.minute, event.event_id),
    )


def plan(events: list[Event], target_id: str) -> dict:
    matches = [event for event in events if event.event_id == target_id]
    if len(matches) != 1:
        raise ValueError("target event must exist exactly once")
    target = matches[0]
    evidence = retrieve(events, target)
    repeated = sum(event.kind == target.kind for event in evidence)
    if target.severity >= 4 or (target.severity >= 3 and repeated >= 2):
        action = "request_shutdown_review"
        rationale = "high severity or repeated medium-severity pattern"
        approval_required = True
    elif target.severity >= 2:
        action = "schedule_inspection"
        rationale = "medium severity; human inspection recommended"
        approval_required = True
    else:
        action = "monitor"
        rationale = "low severity within the observed window"
        approval_required = False
    return {
        "target": asdict(target),
        "evidence_ids": [event.event_id for event in evidence],
        "repeated_same_kind": repeated,
        "proposed_action": action,
        "rationale": rationale,
        "approval_required": approval_required,
        "executed": False,
        "uncertainty": "Synthetic event stream; no sensor calibration or real-world validation.",
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--events", type=Path, default=Path(__file__).with_name("synthetic_events.json"))
    parser.add_argument("--target", default="E-008")
    args = parser.parse_args()
    print(json.dumps(plan(load_events(args.events), args.target), indent=2))


if __name__ == "__main__":
    main()
