"""Load the synthetic ErrorLens dataset into SQLite and print key product metrics."""
from __future__ import annotations

import csv
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_PATH = ROOT / "errorlens.db"
CSV_PATH = ROOT / "data" / "error_events.csv"
SCHEMA_PATH = ROOT / "sql" / "schema.sql"


def build_database(db_path: Path = DB_PATH) -> sqlite3.Connection:
    if db_path.exists():
        db_path.unlink()
    connection = sqlite3.connect(db_path)
    connection.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    with CSV_PATH.open(newline="", encoding="utf-8") as source:
        reader = csv.DictReader(source)
        connection.executemany(
            """INSERT INTO error_events
            (event_id, occurred_at, user_id, session_id, release, platform,
             route, error_type, severity, resolved)
            VALUES
            (:event_id, :occurred_at, :user_id, :session_id, :release, :platform,
             :route, :error_type, :severity, :resolved)""",
            reader,
        )
    connection.commit()
    return connection


def fetch_release_summary(connection: sqlite3.Connection) -> list[tuple]:
    return connection.execute(
        """SELECT release, COUNT(*) AS events,
                  COUNT(DISTINCT user_id) AS affected_users
           FROM error_events
           GROUP BY release
           ORDER BY release"""
    ).fetchall()


def fetch_checkout_payment_errors(connection: sqlite3.Connection) -> list[tuple]:
    return connection.execute(
        """SELECT release, COUNT(*) AS events,
                  COUNT(DISTINCT user_id) AS affected_users
           FROM error_events
           WHERE route = '/checkout' AND error_type = 'PaymentError'
           GROUP BY release
           ORDER BY release"""
    ).fetchall()


def main() -> None:
    connection = build_database()
    print("Error events by release")
    for release, events, users in fetch_release_summary(connection):
        print(f"  {release}: {events} events, {users} affected users")
    print("\nCheckout payment errors by release")
    for release, events, users in fetch_checkout_payment_errors(connection):
        print(f"  {release}: {events} events, {users} affected users")
    connection.close()


if __name__ == "__main__":
    main()
