"""Read-only discovery over the published catalog; no external lookup or auto-import."""
import re
from .catalog import SUMMARY, UPCOMING

MOODS = {'happy': ('Comedy','Family','Animation'), 'emotional': ('Drama','Romance'),
         'suspense': ('Thriller','Mystery','Crime'), 'adventure': ('Action','Adventure','Fantasy'),
         'mind-bending': ('Science Fiction','Sci-Fi & Fantasy','Mystery','Thriller')}
STOP = set('a an the or i me want find show some movie movies series anime about with where who that is of in and to like please film films something koi ek jisme mujhe chahiye wali'.split())


def discover(db, mode='surprise', q='', kind='', mood='suspense'):
    where = ["status='published'"]
    args = []
    if kind:
        where.append('media_type=?'); args.append(kind)
    where.append(UPCOMING if mode == 'upcoming' else 'NOT '+UPCOMING)
    score = '0'
    score_args = []
    order = 'rating DESC,display_order,id'
    if mode == 'upcoming':
        order = 'effective_release,id'
    elif mode == 'surprise':
        order = 'random()'
    elif mode == 'mood':
        genres = MOODS.get(mood, ())
        where.append("EXISTS(SELECT 1 FROM json_each(metadata,'$.genres') WHERE value COLLATE NOCASE IN ("+','.join('?' for _ in genres)+'))')
        args.extend(genres)
    elif mode == 'search':
        tokens = list(dict.fromkeys(t for t in re.findall(r'[^\W_]+',q.lower()) if len(t)>1 and t not in STOP))[:12]
        if not tokens:
            return []
        fields = "lower(title || ' ' || coalesce(json_extract(metadata,'$.description'),'') || ' ' || coalesce(json_extract(metadata,'$.genres'),'') || ' ' || coalesce(json_extract(metadata,'$.cast'),'') || ' ' || coalesce(json_extract(metadata,'$.credits'),''))"
        score = '+'.join(f'(CASE WHEN instr(lower(title),?)>0 THEN 5 WHEN instr({fields},?)>0 THEN 1 ELSE 0 END)' for _ in tokens)
        score_args = [t for token in tokens for t in (token,token)]
        order = 'match_score DESC,rating DESC,id'
    sql = 'SELECT '+SUMMARY+', '+score+' AS match_score FROM titles WHERE '+' AND '.join(where)
    sql = 'SELECT * FROM ('+sql+')' + (' WHERE match_score>0' if mode=='search' else '') + ' ORDER BY '+order+' LIMIT 24'
    return [{k:v for k,v in dict(row).items() if k!='match_score'} for row in db.execute(sql,score_args+args)]
