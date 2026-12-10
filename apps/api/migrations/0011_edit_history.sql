CREATE TABLE consultation_note_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consultation_id INTEGER NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  notes TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX consultation_note_history_lookup ON consultation_note_history(consultation_id, id);
CREATE TRIGGER consultation_notes_history BEFORE UPDATE OF admin_notes ON quote_requests
WHEN NEW.admin_notes IS NOT OLD.admin_notes
BEGIN
  INSERT INTO consultation_note_history(consultation_id,notes) VALUES(OLD.id,OLD.admin_notes);
END;
CREATE TABLE site_settings_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TRIGGER site_settings_history_before_update BEFORE UPDATE OF value ON site_settings
WHEN NEW.value IS NOT OLD.value
BEGIN
  INSERT INTO site_settings_history(value) VALUES(OLD.value);
  DELETE FROM site_settings_history WHERE id NOT IN (SELECT id FROM site_settings_history ORDER BY id DESC LIMIT 50);
END;
