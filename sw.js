// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-67d1684da3',
  FILES = ["./","fonts.css?v=67d1684da3","three.min.js?v=67d1684da3","texts/language.js?v=67d1684da3","texts/en.js?v=67d1684da3","texts/fr.js?v=67d1684da3","texts/es.js?v=67d1684da3","rules/rng.js?v=67d1684da3","rules/picture.js?v=67d1684da3","rules/photo.js?v=67d1684da3","rules/track.js?v=67d1684da3","rules/board.js?v=67d1684da3","rules/queue.js?v=67d1684da3","rules/bosses.js?v=67d1684da3","rules/level-plan.js?v=67d1684da3","rules/level-builder.js?v=67d1684da3","rules/level.js?v=67d1684da3","rules/endless.js?v=67d1684da3","rules/simulator.js?v=67d1684da3","rules/photo-tuner.js?v=67d1684da3","play/season.js?v=67d1684da3","graphics/shapes.js?v=67d1684da3","graphics/materials.js?v=67d1684da3","graphics/gfx-blocks.js?v=67d1684da3","graphics/boss-models.js?v=67d1684da3","graphics/pet-models.js?v=67d1684da3","graphics/gfx-boss.js?v=67d1684da3","graphics/gfx-dolls.js?v=67d1684da3","graphics/gfx-effects.js?v=67d1684da3","graphics/gfx-studio.js?v=67d1684da3","graphics/gfx.js?v=67d1684da3","graphics/items.js?v=67d1684da3","island/statues.js?v=67d1684da3","island/residents.js?v=67d1684da3","island/scenery.js?v=67d1684da3","island/world.js?v=67d1684da3","play/part.js?v=67d1684da3","sound/music.js?v=67d1684da3","sound/sound.js?v=67d1684da3","sound/sfx.js?v=67d1684da3","graphics/chest.js?v=67d1684da3","play/save.js?v=67d1684da3","play/vault.js?v=67d1684da3","play/boosters.js?v=67d1684da3","play/rainbow.js?v=67d1684da3","play/companions.js?v=67d1684da3","play/progress.js?v=67d1684da3","play/match.js?v=67d1684da3","play/lessons.js?v=67d1684da3","play/coach.js?v=67d1684da3","play/input.js?v=67d1684da3","play/quality.js?v=67d1684da3","menu/painter.js?v=67d1684da3","menu/screen.js?v=67d1684da3","menu/home.js?v=67d1684da3","menu/daily.js?v=67d1684da3","menu/ride.js?v=67d1684da3","menu/photos.js?v=67d1684da3","menu/move.js?v=67d1684da3","menu/backup.js?v=67d1684da3","menu/main-menu.js?v=67d1684da3","menu/wishes.js?v=67d1684da3","menu/menu.js?v=67d1684da3","menu/seasons.js?v=67d1684da3","menu/shop.js?v=67d1684da3","menu/unlocks.js?v=67d1684da3","play/game.js?v=67d1684da3","play/main.js?v=67d1684da3","manifest.webmanifest","icon-180.png","icon-512.png"];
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
