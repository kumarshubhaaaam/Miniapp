function e(e) {
  if (!e || typeof e != `string`) return !1;
  let t = e.trim();
  if (!t) return !1;
  let n = new Date(Date.now()+19800000),
    r = n.getUTCFullYear(),
    i = String(n.getUTCMonth() + 1).padStart(2, `0`),
    a = `${r}-${i}-${String(n.getUTCDate()).padStart(2, `0`)}`,
    o = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (o) return `${o[1]}-${o[2]}-${o[3]}` > a;
  let s = t.match(/^(\d{4})-(\d{2})$/);
  if (s) return `${s[1]}-${s[2]}` > `${r}-${i}`;
  let c = t.match(/^(\d{4})$/);
  if (c) return parseInt(c[1], 10) > r;
  let l = Date.parse(t);
  return (
    !isNaN(l) &&
    l > new Date(r, n.getMonth(), n.getDate(), 23, 59, 59, 999).getTime()
  );
}
function t(t) {
  let { mediaType: n, releaseDate: r, status: i, episodeAirDate: a } = t,
    o = (i || ``).trim().toUpperCase();
  return n === `anime`
    ? o === `NOT_YET_RELEASED`
      ? {
          isReleased: !1,
          tooltipText: `Not released yet`,
          reason: `AniList status indicates title is not yet released`,
        }
      : e(r)
        ? {
            isReleased: !1,
            tooltipText: `Not released yet`,
            reason: `Anime release date (${r}) is in the future`,
          }
        : { isReleased: !0 }
    : n === `movie`
      ? e(r)
        ? {
            isReleased: !1,
            tooltipText: `Not released yet`,
            reason: `Movie release date (${r}) is in the future`,
          }
        : !r && [`PLANNED`, `UPCOMING`, `IN PRODUCTION`].includes(o)
          ? {
              isReleased: !1,
              tooltipText: `Not released yet`,
              reason: `Movie status is ${i}`,
            }
          : { isReleased: !0 }
      : n === `tv`
        ? e(r)
          ? {
              isReleased: !1,
              tooltipText: `Not released yet`,
              reason: `TV series first air date (${r}) is in the future`,
            }
          : !r && [`PLANNED`, `UPCOMING`].includes(o)
            ? {
                isReleased: !1,
                tooltipText: `Not released yet`,
                reason: `TV series status is ${i}`,
              }
            : e(a)
              ? {
                  isReleased: !1,
                  tooltipText: `Not released yet`,
                  reason: `Episode air date (${a}) is in the future`,
                }
              : { isReleased: !0 }
        : { isReleased: !0 };
}
export { t };
