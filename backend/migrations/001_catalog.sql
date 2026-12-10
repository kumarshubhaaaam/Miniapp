CREATE TABLE titles (
 id INTEGER PRIMARY KEY AUTOINCREMENT, media_type TEXT NOT NULL, tmdb_id INTEGER,
 imdb_id TEXT, title TEXT NOT NULL COLLATE NOCASE, year INTEGER, rating REAL, release_date TEXT,
 status TEXT NOT NULL CHECK(status IN ('draft','published')), featured INTEGER NOT NULL,
 display_order INTEGER NOT NULL, metadata TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
 UNIQUE(media_type,tmdb_id), UNIQUE(media_type,imdb_id)
);
CREATE UNIQUE INDEX title_manual ON titles(media_type,lower(trim(title)),coalesce(year,0)) WHERE tmdb_id IS NULL AND imdb_id IS NULL;
CREATE INDEX title_public ON titles(status,media_type,display_order,id);
CREATE INDEX title_featured ON titles(status,featured,display_order,id);
CREATE INDEX title_release ON titles(status,release_date DESC,id);
CREATE INDEX title_rating ON titles(status,rating DESC,id);
CREATE INDEX title_year ON titles(year,media_type);
CREATE VIRTUAL TABLE title_search USING fts5(title,content='titles',content_rowid='id',tokenize='trigram');
CREATE TRIGGER titles_ai AFTER INSERT ON titles BEGIN INSERT INTO title_search(rowid,title) VALUES(new.id,new.title); END;
CREATE TRIGGER titles_ad AFTER DELETE ON titles BEGIN INSERT INTO title_search(title_search,rowid,title) VALUES('delete',old.id,old.title); END;
CREATE TRIGGER titles_au AFTER UPDATE OF title ON titles BEGIN INSERT INTO title_search(title_search,rowid,title) VALUES('delete',old.id,old.title); INSERT INTO title_search(rowid,title) VALUES(new.id,new.title); END;
CREATE TABLE groups(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,name TEXT NOT NULL COLLATE NOCASE, UNIQUE(kind,name));
CREATE TABLE membership(title_id INTEGER REFERENCES titles ON DELETE CASCADE,group_id INTEGER REFERENCES groups ON DELETE CASCADE, PRIMARY KEY(title_id,group_id));
CREATE INDEX membership_group ON membership(group_id,title_id);
CREATE TABLE sections(id INTEGER PRIMARY KEY,name TEXT NOT NULL,source TEXT NOT NULL,group_id INTEGER REFERENCES groups ON DELETE CASCADE,position INTEGER NOT NULL,visible INTEGER NOT NULL,maximum INTEGER NOT NULL);
INSERT INTO sections(name,source,position,visible,maximum) VALUES
 ('Hero carousel','hero',0,1,5),('Trending Now','trending',10,1,18),('Popular Movies','movie',20,1,18),('Popular TV Series','series',30,1,20),('Popular Anime','anime',40,1,20),('New Releases','latest',50,1,20),('Upcoming','upcoming',60,1,20),('Featured','featured',70,1,20);
CREATE UNIQUE INDEX one_hero ON sections(source) WHERE source='hero';
CREATE TABLE sources(id INTEGER PRIMARY KEY,name TEXT NOT NULL UNIQUE,url TEXT NOT NULL);
CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
CREATE TABLE admins(id INTEGER PRIMARY KEY,username TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL);
CREATE TABLE sessions(token TEXT PRIMARY KEY,admin_id INTEGER NOT NULL REFERENCES admins ON DELETE CASCADE,csrf TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE audit(id INTEGER PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,target TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE jobs(id INTEGER PRIMARY KEY,actor TEXT NOT NULL,format TEXT NOT NULL,mode TEXT NOT NULL,enrich INTEGER NOT NULL,state TEXT NOT NULL,total INTEGER NOT NULL DEFAULT 0,processed INTEGER NOT NULL DEFAULT 0,failed INTEGER NOT NULL DEFAULT 0,skipped INTEGER NOT NULL DEFAULT 0,created INTEGER NOT NULL DEFAULT 0,updated INTEGER NOT NULL DEFAULT 0,error TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX jobs_state ON jobs(state,id);
CREATE TABLE import_rows(job_id INTEGER REFERENCES jobs ON DELETE CASCADE,n INTEGER NOT NULL,data TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending',error TEXT NOT NULL DEFAULT '',identity TEXT,PRIMARY KEY(job_id,n));
CREATE INDEX pending_rows ON import_rows(job_id,state,n);
CREATE INDEX import_identity ON import_rows(job_id,identity);
