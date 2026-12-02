/* The gallery and the icon set are filed by a photograph's address.
   When the archive moved host, the editor stopped recognising its own
   entries while readers saw no change. */
const { open, SEED } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  console.log(await pg.evaluate((seed) => {
    const T = window.__t, S = T.State, log = [];
    const OLD = 'https://old.example.com/photos/', NEW = T.MEDIA_HOST + 'photos/';
    const build = () => {
      S.magazines = {}; S.articles = {}; S.images = {}; S.gallery = []; S.icons = [];
      eval(seed.replace('https://old.example.com/photos/', OLD));
      S.images['i1'] = { id:'i1', name:'loose', base:NEW, w:400, h:300,
                         files:{ full:'loose.jpg' }, remote:{ full:'loose.jpg' } };
      const all = T.archivePhotos();
      all.forEach(p => T.setInGallery(p, true, 'x'));
      const f2 = all.find(p => p.b && p.b.id === 'f2');
      if(f2) T.markIcon(f2.f, true, 'a gull');
      return all.length;
    };
    const seen = () => ({
      editor: T.archivePhotos().filter(p => T.photoIsFeatured(p)).length,
      reader: T.galleryPayload().length,
      icons:  T.archivePhotos().filter(p => T.inIconSet(p.key)).length
    });
    build();
    const was = seen();
    log.push('before anything moves   editor ' + was.editor + ' · reader ' + was.reader + ' · icons ' + was.icons);
    /* the damage: an address rewritten without the curation being told */
    Object.values(S.articles).forEach(a => a.blocks.forEach(x => {
      if(x.t === 'fig' && x.base === OLD) x.base = NEW; }));
    Object.values(S.magazines).forEach(m => {
      if(m.coverSrc && m.coverSrc.base === OLD) m.coverSrc.base = NEW;
      if(m.mediaBase === OLD) m.mediaBase = NEW; });
    const hurt = seen();
    log.push('after a silent rewrite  editor ' + hurt.editor + ' · reader ' + hurt.reader + ' · icons ' + hurt.icons
             + (hurt.editor < was.editor ? '   <- the editor has lost sight of some' : ''));
    const healed = T.healCuration();
    const now = seen();
    log.push('healed ' + healed + ', leaving  editor ' + now.editor + ' · reader ' + now.reader + ' · icons ' + now.icons
             + (now.editor === was.editor && now.icons === was.icons ? '   ok' : '   STILL WRONG'));
    log.push('healing again finds ' + T.healCuration() + '   (nothing left)   ' +
             (T.healCuration() === 0 ? 'ok' : 'WRONG'));
    return log.join('\n');
  }, SEED('https://old.example.com/photos/')));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
