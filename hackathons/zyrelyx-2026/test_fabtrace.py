import unittest
from pathlib import Path
from fabtrace import Event, load_events, plan, retrieve


DATA = Path(__file__).with_name("synthetic_events.json")


class TriageTests(unittest.TestCase):
    def test_repeated_pattern_requires_human_review(self):
        result = plan(load_events(DATA), "E-008")
        self.assertEqual(result["proposed_action"], "request_shutdown_review")
        self.assertTrue(result["approval_required"])
        self.assertFalse(result["executed"])
        self.assertEqual(result["repeated_same_kind"], 2)

    def test_other_machine_and_future_are_excluded(self):
        events = load_events(DATA)
        target = next(event for event in events if event.event_id == "E-008")
        self.assertNotIn("E-003", [event.event_id for event in retrieve(events, target)])
        self.assertNotIn("E-008", [event.event_id for event in retrieve(events, target)])

    def test_low_severity_only_monitors(self):
        events = [Event("A", "M", "temp", 1, 5, "synthetic")]
        result = plan(events, "A")
        self.assertEqual(result["proposed_action"], "monitor")
        self.assertFalse(result["approval_required"])

    def test_duplicate_ids_fail_closed(self):
        event = Event("A", "M", "temp", 1, 5, "synthetic")
        with self.assertRaises(ValueError):
            plan([event, event], "A")


if __name__ == "__main__":
    unittest.main()
