// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-a93c2e9b2c',
  FILES = ["./","fonts.css?v=a93c2e9b2c","three.min.js?v=a93c2e9b2c","texts/language.js?v=a93c2e9b2c","texts/en.js?v=a93c2e9b2c","texts/fr.js?v=a93c2e9b2c","texts/es.js?v=a93c2e9b2c","rules/rng.js?v=a93c2e9b2c","rules/picture.js?v=a93c2e9b2c","rules/photo.js?v=a93c2e9b2c","rules/track.js?v=a93c2e9b2c","rules/board.js?v=a93c2e9b2c","rules/queue.js?v=a93c2e9b2c","rules/bosses.js?v=a93c2e9b2c","rules/level-plan.js?v=a93c2e9b2c","rules/level-builder.js?v=a93c2e9b2c","rules/level.js?v=a93c2e9b2c","rules/endless.js?v=a93c2e9b2c","rules/simulator.js?v=a93c2e9b2c","rules/photo-tuner.js?v=a93c2e9b2c","play/season.js?v=a93c2e9b2c","graphics/shapes.js?v=a93c2e9b2c","graphics/materials.js?v=a93c2e9b2c","graphics/gfx-blocks.js?v=a93c2e9b2c","graphics/boss-models.js?v=a93c2e9b2c","graphics/pet-models.js?v=a93c2e9b2c","graphics/gfx-portal.js?v=a93c2e9b2c","graphics/gfx-boss.js?v=a93c2e9b2c","graphics/gfx-dolls.js?v=a93c2e9b2c","graphics/gfx-effects.js?v=a93c2e9b2c","graphics/gfx-studio.js?v=a93c2e9b2c","graphics/gfx.js?v=a93c2e9b2c","graphics/items.js?v=a93c2e9b2c","island/statues.js?v=a93c2e9b2c","island/residents.js?v=a93c2e9b2c","island/scenery.js?v=a93c2e9b2c","island/world.js?v=a93c2e9b2c","play/part.js?v=a93c2e9b2c","sound/music.js?v=a93c2e9b2c","sound/sound.js?v=a93c2e9b2c","sound/sfx.js?v=a93c2e9b2c","graphics/chest.js?v=a93c2e9b2c","play/save.js?v=a93c2e9b2c","play/vault.js?v=a93c2e9b2c","play/boosters.js?v=a93c2e9b2c","play/rainbow.js?v=a93c2e9b2c","play/companions.js?v=a93c2e9b2c","play/progress.js?v=a93c2e9b2c","play/match.js?v=a93c2e9b2c","play/lessons.js?v=a93c2e9b2c","play/coach.js?v=a93c2e9b2c","play/input.js?v=a93c2e9b2c","play/quality.js?v=a93c2e9b2c","menu/painter.js?v=a93c2e9b2c","menu/screen.js?v=a93c2e9b2c","menu/home.js?v=a93c2e9b2c","menu/daily.js?v=a93c2e9b2c","menu/ride.js?v=a93c2e9b2c","menu/photos.js?v=a93c2e9b2c","menu/move.js?v=a93c2e9b2c","menu/backup.js?v=a93c2e9b2c","menu/main-menu.js?v=a93c2e9b2c","menu/wishes.js?v=a93c2e9b2c","menu/menu.js?v=a93c2e9b2c","menu/seasons.js?v=a93c2e9b2c","menu/shop.js?v=a93c2e9b2c","menu/unlocks.js?v=a93c2e9b2c","play/game.js?v=a93c2e9b2c","play/main.js?v=a93c2e9b2c","manifest.webmanifest","icon-180.png","icon-512.png"];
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
