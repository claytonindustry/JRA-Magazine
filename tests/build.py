#!/usr/bin/env python3
"""Build a testable copy of index.html.

The app talks to Firebase over REST and will not open the editor to
anyone it has not signed in.  Neither is wanted in a test, so this
swaps three things and leaves everything else exactly as it ships:

  * the database layer, for an in-memory tree the test can read and
    write through ``__t.__FIX``;
  * ``restoreSession``, so the page comes up signed in as a listed
    owner with a proved address;
  * the end of the script, where a hook hands the test the functions
    it needs by name.

Usage:  python3 tests/build.py [outdir]      (default: tests/)
"""
import io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT  = sys.argv[1] if len(sys.argv) > 1 else HERE

DB_REAL = """const dbGet = (p, q) => dbReq('GET', p, undefined, q);
const dbSet = (p, v) => dbReq('PUT', p, v === undefined ? null : v);
const dbUpd = (p, v) => dbReq('PATCH', p, v === undefined ? {} : v);
const dbDel = (p) => dbReq('DELETE', p);"""

DB_FAKE = """/* ---- the database, in memory, for tests ---- */
const __FIX = {};
const __walk = (p, make) => {
  const parts = String(p).split('/').filter(Boolean);
  let o = __FIX;
  for(let i = 0; i < parts.length - 1; i++){
    if(o[parts[i]] == null || typeof o[parts[i]] !== 'object'){
      if(!make) return [null, null];
      o[parts[i]] = {};
    }
    o = o[parts[i]];
  }
  return [o, parts[parts.length - 1]];
};
const __clone = (v) => v == null ? null : JSON.parse(JSON.stringify(v));
const dbGet = async (p) => { const [o, k] = __walk(p, false);
  return (o && o[k] !== undefined) ? __clone(o[k]) : null; };
const dbSet = async (p, v) => { const [o, k] = __walk(p, true);
  if(v === undefined || v === null) delete o[k]; else o[k] = __clone(v); };
const dbUpd = async (p, v) => { const [o, k] = __walk(p, true);
  o[k] = Object.assign({}, o[k] || {}, __clone(v) || {}); };
const dbDel = async (p) => { const [o, k] = __walk(p, false); if(o) delete o[k]; };

/* signed in as somebody the list calls an owner, with a proved address */
const __ME = 'test@example.com';
restoreSession = async () => {
  Session = { idToken:'t', refreshToken:'r', until: Date.now() + 36e5,
              uid:'t', email: __ME, verified:true };
  __FIX.people = { 'test@example,com': { name:'Tester', role:'owner' } };
  return { uid:'t', email: __ME, verified:true };
};"""

REST_REAL = """async function restGet(path){
  const r = await fetch(`${DB_URL}/${path}.json`);
  if(!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}"""

REST_FAKE = """async function restGet(path){
  /* the reader reads the same tree the editor writes, so a test can
     publish an issue and then read it as a visitor would */
  const parts = String(path).split('/').filter(Boolean);
  let o = __FIX;
  for(const k of parts){ if(o == null) return null; o = o[k]; }
  return o === undefined ? null : JSON.parse(JSON.stringify(o));
}"""

HOOK = """
/* ---- what the tests reach for, by name ---- */
window.__t = {
  __FIX, State, Reader, Chat,
  h, uid, arr, plainText, escapeHtml, sanitizeInline,
  newArticle, newMagazine, ensureHead, magArticles,
  blocksHtml, blocksFromHtml, buildIssue, articlePayloadIn,
  resolveFig, figUrl, photoKey, isIcon, widthPct, forScreen,
  archivePhotos, setInGallery, galleryPayload, gallerySet, photoIsFeatured,
  markIcon, inIconSet, healCuration, saveCuration, movePhotos, countPhotosAt,
  doPublish, unpublishMagazine, publishGallery,
  linesToParagraphs, groupLines, pasteParagraphs,
  openMagSettings, openMagTranslations, workAccount, webCards,
  openPhotoInfo, figNode, videoNode, wordsBox, capMarks, toggleAsIs, archivePhotos,
  curMag, curArt, curDoc, saveDoc, saveMagazine, renderWork, renderBlocks,
  SPANE_LABEL, SPANES, MEDIA_HOST, LOCAL, APP_VERSION, tongues, artStamp,
  hostOf, peopleKey, isOwner, mayPublish
};
"""

def main():
    src = io.open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    for real, fake, what in ((DB_REAL, DB_FAKE, 'database layer'),
                             (REST_REAL, REST_FAKE, 'restGet')):
        if src.count(real) != 1:
            raise SystemExit('build.py is out of date: could not find the %s '
                             'in index.html (found %d)' % (what, src.count(real)))
        src = src.replace(real, fake, 1)
    i = src.rindex('</script>')
    src = src[:i] + HOOK + src[i:]
    out = os.path.join(OUT, 't.html')
    io.open(out, 'w', encoding='utf-8').write(src)
    print('built ' + out)

main()
