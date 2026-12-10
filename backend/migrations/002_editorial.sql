CREATE TABLE revision(id INTEGER PRIMARY KEY CHECK(id=1), generation TEXT NOT NULL, version INTEGER NOT NULL);
INSERT INTO revision VALUES(1,lower(hex(randomblob(16))),0);
INSERT INTO groups(kind,name) VALUES('categories','Action'),('categories','Sci-Fi'),('categories','Thrillers'),('categories','Comedy'),('collections','Currently Airing Anime') ON CONFLICT DO NOTHING;
INSERT INTO sections(name,source,group_id,position,visible,maximum) SELECT name,'group',id,51,1,19 FROM groups WHERE kind='categories' AND name='Action';
INSERT INTO sections(name,source,group_id,position,visible,maximum) SELECT name,'group',id,52,1,18 FROM groups WHERE kind='categories' AND name='Sci-Fi';
INSERT INTO sections(name,source,group_id,position,visible,maximum) SELECT name,'group',id,53,1,20 FROM groups WHERE kind='categories' AND name='Thrillers';
INSERT INTO sections(name,source,group_id,position,visible,maximum) SELECT name,'group',id,54,1,18 FROM groups WHERE kind='categories' AND name='Comedy';
INSERT INTO sections(name,source,group_id,position,visible,maximum) SELECT name,'group',id,55,1,20 FROM groups WHERE kind='collections' AND name='Currently Airing Anime';
