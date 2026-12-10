import sqlite3
import unittest
from pathlib import Path

class BookingDatabaseTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.execute('PRAGMA foreign_keys=ON')
        for migration in sorted((Path(__file__).parent.parent / 'migrations').glob('*.sql')):
            self.db.executescript(migration.read_text())
    def tearDown(self):
        self.db.close()
    def book(self, date='2030-01-10', status='pending'):
        return self.db.execute("INSERT INTO quote_requests(items,name,phone,email,postcode,preferred_date,preferred_time_window,status) VALUES ('[]','Test','01234567890','test@example.invalid','GU15 3AA',?,'Morning (9am - 12pm)',?)", (date,status)).lastrowid
    def test_conflict_and_atomic_notification(self):
        first = self.book()
        with self.assertRaises(sqlite3.IntegrityError): self.book()
        self.assertEqual(self.db.execute('SELECT booking_id FROM booking_notifications').fetchall(), [(first,)])
    def test_reschedule_conflict(self):
        self.book()
        second = self.book('2030-01-11')
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("UPDATE quote_requests SET preferred_date='2030-01-10' WHERE id=?", (second,))
    def test_cancel_and_reactivate(self):
        first = self.book(status='cancelled')
        self.book()
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("UPDATE quote_requests SET status='pending' WHERE id=?", (first,))
    def test_delete_removes_notification(self):
        first = self.book()
        self.db.execute('DELETE FROM quote_requests WHERE id=?', (first,))
        self.assertEqual(self.db.execute('SELECT count(*) FROM booking_notifications').fetchone()[0], 0)

    def test_note_history_and_settings_restore_snapshot(self):
        first = self.book()
        self.db.execute("UPDATE quote_requests SET admin_notes='First notes' WHERE id=?", (first,))
        self.db.execute("UPDATE quote_requests SET admin_notes='Second notes' WHERE id=?", (first,))
        rows = self.db.execute('SELECT notes FROM consultation_note_history WHERE consultation_id=? ORDER BY id', (first,)).fetchall()
        self.assertEqual(rows, [('',), ('First notes',)])
        self.db.execute("UPDATE site_settings SET value='{}' WHERE key='public'")
        self.assertEqual(self.db.execute('SELECT count(*) FROM site_settings_history').fetchone()[0], 1)

if __name__ == '__main__': unittest.main()
