ALTER TABLE titles ADD COLUMN added_via TEXT NOT NULL DEFAULT 'legacy'
    CHECK (added_via IN ('legacy', 'manual', 'automatic'));

-- Title IDs are never reused. Historical manual creations carry the exact ID in the audit log.
UPDATE titles SET added_via='manual'
WHERE media_type='movie' AND id IN (
    SELECT CAST(target AS INTEGER) FROM audit WHERE action='Create title'
);
