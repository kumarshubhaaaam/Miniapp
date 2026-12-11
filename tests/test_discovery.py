import sqlite3
import unittest
import json
from backend.discovery import discover

class DiscoveryTests(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:')
        self.db.row_factory=sqlite3.Row
        self.db.execute('CREATE TABLE titles(id INTEGER,slug TEXT,media_type TEXT,title TEXT,year INTEGER,rating REAL,status TEXT,featured INTEGER,display_order INTEGER,metadata TEXT,effective_release TEXT)')
        def add(i,title,genre,description,status='published',date='2020-01-01',kind='movie',cast=None):
            self.db.execute('INSERT INTO titles VALUES(?,?,?,?,?,?,?,?,?,?,?)',(i,'title-'+str(i),kind,title,2020,8,status,0,i,json.dumps({'genres':[genre],'description':description,'cast':cast or [],'playback_url':'secret'}),date))
        add(1,'Space Journey','Science Fiction','A voyage through space',cast=['Example Actor'])
        add(2,'Comedy Night','Comedy','Funny people')
        add(3,'Secret Draft','Comedy','space',status='draft')
        add(4,'Future Film','Thriller','space',date='2999-01-01')
        add(5,'Detective','Crime','Investigation',kind='series')
    def tearDown(self):self.db.close()
    def test_search(self):
        rows=discover(self.db,'search','movie about space')
        self.assertEqual([r['id'] for r in rows],[1]); self.assertNotIn('metadata',rows[0]); self.assertNotIn('playback_url',rows[0])
    def test_actor(self):self.assertEqual([r['id'] for r in discover(self.db,'search','Example Actor')],[1])
    def test_mood(self):self.assertEqual([r['id'] for r in discover(self.db,'mood',mood='happy')],[2])
    def test_upcoming(self):self.assertEqual([r['id'] for r in discover(self.db,'upcoming')],[4])
    def test_type(self):self.assertEqual([r['id'] for r in discover(self.db,'rated',kind='series')],[5])
    def test_surprise(self):self.assertEqual({r['id'] for r in discover(self.db)},{1,2,5})
    def test_injection(self):self.assertEqual(discover(self.db,'search',"' OR 1=1 --"),[])
