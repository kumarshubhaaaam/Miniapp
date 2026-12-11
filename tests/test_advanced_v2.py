import os,tempfile,unittest,sqlite3,time,json
from datetime import datetime,timezone,timedelta
from unittest.mock import patch
from fastapi import FastAPI
from fastapi.testclient import TestClient
from backend import advanced_ops as a,passkeys,auth
from backend.db import migrate,database,directory
from backend.catalog import save
from backend.models import Title

class AdvancedV2(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        p=patch.dict(os.environ,{'NX_DATA':self.temp.name,'NX_PARTY_HOSTS':'licensed.example','NX_AI_API_KEY':'','NX_RELEASE_BOT_TOKEN':'','NX_RELEASE_CHAT_ID':'','NX_HEALTH_HOSTS':'','NX_ADMIN_HOST':'admin.netxstream.online'});p.start();self.addCleanup(p.stop)
        migrate()
        app=FastAPI();app.include_router(a.router);app.include_router(a.admin);app.include_router(passkeys.router);app.dependency_overrides[auth.current]=lambda:{'username':'tester','csrf':'test'};self.client=TestClient(app)
        with database(True) as db:
            self.title=save(db,Title(title='Test direct',media_type='movie',status='published',playback_url='https://licensed.example/test.mp4'))
            self.draft=save(db,Title(title='Draft',media_type='movie',status='draft'))
    def test_schedule_and_publish(self):
        due=datetime.now(timezone.utc)+timedelta(minutes=1)
        r=self.client.post('/api/admin/advanced/schedule',json={'title_id':self.draft,'at':due.isoformat()});self.assertEqual(r.status_code,200,r.text)
        with database(True) as db:db.execute('UPDATE nx_publish SET due=?',(a.now()-1,))
        a.publish_due()
        with database() as db:self.assertEqual(db.execute('SELECT status FROM titles WHERE id=?',(self.draft,)).fetchone()[0],'published');self.assertEqual(db.execute('SELECT count(*) FROM nx_publish').fetchone()[0],0)
    def test_sync_conflict_delete(self):
        data={'revision':0,'watchlist':[{'id':'nx1','mediaType':'movie','title':'Test','secret':'must not persist'}],'progress':[]}
        r=self.client.post('/api/advanced/sync',json=data);self.assertEqual(r.status_code,200,r.text);code=r.json()['code'];headers={'X-NX-Key':code}
        remote=self.client.get('/api/advanced/sync',headers=headers).json();self.assertNotIn('secret',remote['watchlist'][0]);self.assertEqual(remote['revision'],1)
        data['revision']=1;self.assertEqual(self.client.put('/api/advanced/sync',json=data,headers=headers).status_code,200);self.assertEqual(self.client.put('/api/advanced/sync',json=data,headers=headers).status_code,409)
        self.assertEqual(self.client.get('/api/advanced/sync').status_code,404);self.client.delete('/api/advanced/sync',headers=headers);self.assertEqual(self.client.get('/api/advanced/sync',headers=headers).status_code,404)
    def test_room_host_only(self):
        r=self.client.post('/api/advanced/rooms',json={'ref':str(self.title),'position':12,'playing':False});self.assertEqual(r.status_code,200,r.text);room=r.json();headers={'X-NX-Key':room['code']}
        self.assertEqual(self.client.get('/api/advanced/rooms',headers=headers).json()['position'],12)
        self.assertNotEqual(self.client.put('/api/advanced/rooms',headers=headers,json={'position':20,'playing':False}).status_code,200)
        headers['X-NX-Owner']=room['owner'];self.assertEqual(self.client.put('/api/advanced/rooms',headers=headers,json={'position':20,'playing':False}).status_code,200);self.assertEqual(self.client.get('/api/advanced/rooms',headers=headers).json()['position'],20)
        self.client.delete('/api/advanced/rooms',headers=headers);self.assertEqual(self.client.get('/api/advanced/rooms',headers=headers).status_code,404)
    def test_backup_and_retention(self):
        a.backup_tick();files=list((directory()/'backups').glob('auto-catalog-*.sqlite'));self.assertEqual(len(files),1)
        with sqlite3.connect(files[0]) as db:self.assertEqual(db.execute('PRAGMA quick_check').fetchone()[0],'ok')
        self.assertFalse(a.due('backup'))
    def test_optional_services(self):
        self.assertEqual(self.client.post('/api/advanced/ai',json={'q':'space movie'}).status_code,503)
        self.assertEqual(self.client.post('/api/admin/passkeys/login/options',json={'username':'test'},headers={'Origin':'https://evil.example'}).status_code,403)
        self.assertEqual(self.client.post('/api/advanced/sync',json={'revision':0,'watchlist':[],'progress':[]},headers={'Sec-Fetch-Site':'cross-site'}).status_code,403)
    def test_health_private_ip_blocked(self):
        with patch('socket.getaddrinfo',return_value=[(2,1,6,'',('127.0.0.1',443))]),patch('socket.create_connection') as connect:
            self.assertIn('unreachable',a.probe('licensed.example'));connect.assert_not_called()
    def test_ai_filters_untrusted_ids(self):
        fake=type('Response',(),{'raise_for_status':lambda self:None,'json':lambda self:{'choices':[{'message':{'content':json.dumps({'ids':[self_id,999999,self_id]})}}]}})
        self_id=self.title
        with patch.dict(os.environ,{'NX_AI_API_KEY':'test'}),patch('httpx.post',return_value=fake()):
            r=self.client.post('/api/advanced/ai',json={'q':'test direct'});self.assertEqual(r.status_code,200,r.text);self.assertEqual([x['id'] for x in r.json()['items']],[self.title]);self.assertNotIn('playback_url',r.json()['items'][0])
    def test_notification_baseline_and_new(self):
        fake=type('Response',(),{'is_success':True,'json':lambda self:{'ok':True}})
        with patch.dict(os.environ,{'NX_RELEASE_BOT_TOKEN':'test','NX_RELEASE_CHAT_ID':'test'}),patch('httpx.post',return_value=fake()) as post:
            a.notify_tick();post.assert_not_called()
            with database(True) as db:db.execute("UPDATE titles SET status='published' WHERE id=?",(self.draft,))
            a.notify_tick();post.assert_called_once();a.notify_tick();post.assert_called_once()
