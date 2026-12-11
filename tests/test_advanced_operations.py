import os, sqlite3, tempfile, unittest
from unittest.mock import patch
from backend.db import migrate,directory
from backend.metrics import record,snapshot
from backend.backup import backup

class OperationsTests(unittest.TestCase):
    def test_metrics_aggregate(self):
        with tempfile.TemporaryDirectory() as tmp,patch.dict(os.environ,{'NX_DATA':tmp}):
            self.assertEqual(snapshot(),(0,[]))
            record(1);record(1);record(2)
            self.assertEqual(snapshot(),(3,[(1,2),(2,1)]))
            with sqlite3.connect(directory()/'playback_metrics.sqlite') as db:
                self.assertEqual([r[1] for r in db.execute('PRAGMA table_info(counts)')],['day','title_id','n'])
    def test_backup(self):
        with tempfile.TemporaryDirectory() as tmp,patch.dict(os.environ,{'NX_DATA':tmp}):
            migrate(); target=backup();self.assertTrue(target.is_file())
            with sqlite3.connect(target) as db:self.assertEqual(db.execute('PRAGMA quick_check').fetchone()[0],'ok')
