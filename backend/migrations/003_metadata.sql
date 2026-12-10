ALTER TABLE titles ADD COLUMN effective_release TEXT GENERATED ALWAYS AS (coalesce(json_extract(metadata,'$.release_override'),json_extract(metadata,'$.india_release_date'),release_date)) VIRTUAL;
CREATE INDEX titles_regional_release ON titles(status,media_type,effective_release,id);
CREATE TABLE refresh_jobs(id INTEGER PRIMARY KEY,actor TEXT NOT NULL,kind TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'running',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE refresh_items(job_id INTEGER NOT NULL REFERENCES refresh_jobs ON DELETE CASCADE,title_id INTEGER NOT NULL,tmdb_id INTEGER,media_type TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending',error TEXT NOT NULL DEFAULT '',PRIMARY KEY(job_id,title_id));
CREATE INDEX refresh_pending ON refresh_items(job_id,state,title_id);
CREATE TABLE worker_schedule(name TEXT PRIMARY KEY, next_run INTEGER NOT NULL);
CREATE TABLE legacy_overrides(title_id INTEGER PRIMARY KEY REFERENCES titles ON DELETE CASCADE, fields TEXT NOT NULL);
INSERT INTO legacy_overrides(title_id,fields)
 SELECT t.id,(SELECT json_group_array(key) FROM json_each(json_patch(t.metadata,json_object('title',t.title,'year',t.year,'rating',t.rating,'release_date',t.release_date,'imdb_id',t.imdb_id))) WHERE key IN ('title','year','rating','release_date','imdb_id','description','original_title','runtime','genres','languages','country','poster_url','backdrop_url','logo_url','trailer_url','seasons','cast') AND value IS NOT NULL AND value NOT IN ('','[]'))
 FROM titles t WHERE EXISTS(SELECT 1 FROM audit a WHERE a.action='Edit title' AND a.target=cast(t.id AS TEXT));
