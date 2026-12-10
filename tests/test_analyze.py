import tempfile
import unittest
from pathlib import Path

from src.analyze import build_database, fetch_checkout_payment_errors, fetch_release_summary


class ErrorLensTests(unittest.TestCase):
    def test_dataset_loads_expected_number_of_events(self):
        with tempfile.TemporaryDirectory() as tmp:
            connection = build_database(Path(tmp) / "test.db")
            count = connection.execute("SELECT COUNT(*) FROM error_events").fetchone()[0]
            connection.close()
        self.assertEqual(count, 2000)

    def test_release_summary_has_all_releases(self):
        with tempfile.TemporaryDirectory() as tmp:
            connection = build_database(Path(tmp) / "test.db")
            summary = fetch_release_summary(connection)
            connection.close()
        self.assertEqual({row[0] for row in summary}, {"1.8.0", "1.8.1", "1.9.0", "1.9.1"})

    def test_checkout_payment_error_query_returns_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            connection = build_database(Path(tmp) / "test.db")
            results = fetch_checkout_payment_errors(connection)
            connection.close()
        self.assertTrue(results)
        self.assertTrue(all(events > 0 and users > 0 for _, events, users in results))


if __name__ == "__main__":
    unittest.main()
