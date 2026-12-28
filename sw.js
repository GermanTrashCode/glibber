// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-54c06ba046',
  FILES = ["./","fonts.css?v=54c06ba046","three.min.js?v=54c06ba046","texts/language.js?v=54c06ba046","texts/en.js?v=54c06ba046","texts/fr.js?v=54c06ba046","texts/es.js?v=54c06ba046","rules/rng.js?v=54c06ba046","rules/picture.js?v=54c06ba046","rules/photo.js?v=54c06ba046","rules/track.js?v=54c06ba046","rules/board.js?v=54c06ba046","rules/queue.js?v=54c06ba046","rules/bosses.js?v=54c06ba046","rules/level-plan.js?v=54c06ba046","rules/level-builder.js?v=54c06ba046","rules/level.js?v=54c06ba046","rules/endless.js?v=54c06ba046","rules/simulator.js?v=54c06ba046","rules/photo-tuner.js?v=54c06ba046","play/season.js?v=54c06ba046","graphics/shapes.js?v=54c06ba046","graphics/materials.js?v=54c06ba046","graphics/gfx-blocks.js?v=54c06ba046","graphics/boss-models.js?v=54c06ba046","graphics/gfx-boss.js?v=54c06ba046","graphics/gfx-dolls.js?v=54c06ba046","graphics/gfx-effects.js?v=54c06ba046","graphics/gfx-studio.js?v=54c06ba046","graphics/gfx.js?v=54c06ba046","graphics/items.js?v=54c06ba046","island/statues.js?v=54c06ba046","island/residents.js?v=54c06ba046","island/scenery.js?v=54c06ba046","island/world.js?v=54c06ba046","play/part.js?v=54c06ba046","sound/music.js?v=54c06ba046","sound/sound.js?v=54c06ba046","sound/sfx.js?v=54c06ba046","graphics/chest.js?v=54c06ba046","play/save.js?v=54c06ba046","play/boosters.js?v=54c06ba046","play/companions.js?v=54c06ba046","play/progress.js?v=54c06ba046","play/match.js?v=54c06ba046","play/lessons.js?v=54c06ba046","play/coach.js?v=54c06ba046","play/input.js?v=54c06ba046","play/quality.js?v=54c06ba046","menu/painter.js?v=54c06ba046","menu/screen.js?v=54c06ba046","menu/home.js?v=54c06ba046","menu/daily.js?v=54c06ba046","menu/ride.js?v=54c06ba046","menu/photos.js?v=54c06ba046","menu/move.js?v=54c06ba046","menu/backup.js?v=54c06ba046","menu/main-menu.js?v=54c06ba046","menu/wishes.js?v=54c06ba046","menu/menu.js?v=54c06ba046","menu/seasons.js?v=54c06ba046","menu/shop.js?v=54c06ba046","menu/unlocks.js?v=54c06ba046","play/game.js?v=54c06ba046","play/main.js?v=54c06ba046","manifest.webmanifest","icon-180.png","icon-512.png"];
addEventListener('install', e => {
  skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('glibber-') && k !== CACHE).map(k => caches.delete(k))))
  )
);
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Die Seite selbst kommt frisch aus dem Netz, alles andere trägt seine Fassung in der Adresse
  e.respondWith(
    e.request.mode === 'navigate'
      ? fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match('./'))
      : caches.match(e.request).then(hit => hit || fetch(e.request))
  );
});
