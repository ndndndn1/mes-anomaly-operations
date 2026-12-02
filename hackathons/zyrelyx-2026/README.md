# FabTrace Sprint: auditable factory event triage

An original Dec 2, 2026 sprint prototype for an AI Agent hackathon. It turns a
synthetic equipment event into an evidence-backed action proposal. The bounded
retrieval step supplies same-machine history; the policy step explains the
decision and requires a human checkpoint for consequential actions. It never
shuts down equipment or contacts a real system.

## Run

Requires Python 3.10+ and no third-party packages or API account.

```bash
python fabtrace.py --target E-008
python -m unittest -v
```

The JSON output contains the target, evidence IDs, repetition count, proposed
action, rationale, approval flag, executed=false, and a data limitation.

## Scope and limits

- `synthetic_events.json` is entirely fictional and contains no research or
  production data.
- The current planner is deterministic. It demonstrates an agent workflow but
  **does not claim model inference or learned prediction**. A later sprint
  extension could add a locally runnable open-weight model for extraction,
  with these explicit checks still gating any consequential proposal.
- No real machine control, actual utility claim, measured model accuracy,
  deployed web UI, public video, or final hackathon submission is included.
- All core code in this folder was written during the Dec 1–7 sprint window.
  Any later external library or template must be credited under event rules.

## Planned submission work

1. Add an inspectable web UI and local model adapter that remains free to run.
2. Exercise failure cases and publish a short technical walkthrough.
3. Register through Devpost with the confirmed account and review the rules.
4. Publish the completed sprint build and submit its direct folder link,
   deployment, and demo; retain separate registration and final-submit evidence.

When hosted under `ndndndn1/mes-anomaly-operations`, this folder follows that
repository's MIT license. The parent repository predates the hackathon and is
not part of this sprint submission; only this folder is proposed as new work.
This prototype is on the public `hackathon/zyrelyx-2026-fabtrace` branch.
