CREATE TABLE consultation_followups (
  consultation_id INTEGER PRIMARY KEY REFERENCES quote_requests(id) ON DELETE CASCADE,
  due_date TEXT NOT NULL,
  assigned_to TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX consultation_followups_due ON consultation_followups(due_date);
