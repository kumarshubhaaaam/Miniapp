ALTER TABLE titles ADD COLUMN slug TEXT;
CREATE UNIQUE INDEX title_slug ON titles(slug) WHERE slug IS NOT NULL;
