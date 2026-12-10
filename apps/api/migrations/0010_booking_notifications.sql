CREATE TABLE booking_notifications (
  booking_id INTEGER PRIMARY KEY REFERENCES quote_requests(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_error TEXT
);
CREATE INDEX booking_notifications_due ON booking_notifications(status, next_attempt_at);
CREATE TRIGGER quote_requests_queue_notification AFTER INSERT ON quote_requests
BEGIN
  INSERT INTO booking_notifications(booking_id) VALUES (NEW.id);
END;
