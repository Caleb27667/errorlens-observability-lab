-- ErrorLens: minimal event model for product-oriented error analysis
CREATE TABLE IF NOT EXISTS error_events (
    event_id TEXT PRIMARY KEY,
    occurred_at TEXT NOT NULL,
    user_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    release TEXT NOT NULL,
    platform TEXT NOT NULL,
    route TEXT NOT NULL,
    error_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    resolved INTEGER NOT NULL CHECK (resolved IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_errors_time ON error_events(occurred_at);
CREATE INDEX IF NOT EXISTS idx_errors_release ON error_events(release);
CREATE INDEX IF NOT EXISTS idx_errors_user ON error_events(user_id);
