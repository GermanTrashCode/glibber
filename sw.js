// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-be9cf71930',
  FILES = ["./","fonts.css?v=be9cf71930","three.min.js?v=be9cf71930","texts/language.js?v=be9cf71930","texts/en.js?v=be9cf71930","texts/fr.js?v=be9cf71930","texts/es.js?v=be9cf71930","rules/rng.js?v=be9cf71930","rules/picture.js?v=be9cf71930","rules/photo.js?v=be9cf71930","rules/track.js?v=be9cf71930","rules/board.js?v=be9cf71930","rules/queue.js?v=be9cf71930","rules/bosses.js?v=be9cf71930","rules/level-plan.js?v=be9cf71930","rules/level-builder.js?v=be9cf71930","rules/level.js?v=be9cf71930","rules/endless.js?v=be9cf71930","rules/simulator.js?v=be9cf71930","rules/photo-tuner.js?v=be9cf71930","play/season.js?v=be9cf71930","graphics/shapes.js?v=be9cf71930","graphics/materials.js?v=be9cf71930","graphics/gfx-blocks.js?v=be9cf71930","graphics/boss-models.js?v=be9cf71930","graphics/gfx-boss.js?v=be9cf71930","graphics/gfx-dolls.js?v=be9cf71930","graphics/gfx-effects.js?v=be9cf71930","graphics/gfx-studio.js?v=be9cf71930","graphics/gfx.js?v=be9cf71930","graphics/items.js?v=be9cf71930","island/statues.js?v=be9cf71930","island/residents.js?v=be9cf71930","island/scenery.js?v=be9cf71930","island/world.js?v=be9cf71930","play/part.js?v=be9cf71930","sound/music.js?v=be9cf71930","sound/sound.js?v=be9cf71930","sound/sfx.js?v=be9cf71930","graphics/chest.js?v=be9cf71930","play/save.js?v=be9cf71930","play/vault.js?v=be9cf71930","play/boosters.js?v=be9cf71930","play/companions.js?v=be9cf71930","play/progress.js?v=be9cf71930","play/match.js?v=be9cf71930","play/lessons.js?v=be9cf71930","play/coach.js?v=be9cf71930","play/input.js?v=be9cf71930","play/quality.js?v=be9cf71930","menu/painter.js?v=be9cf71930","menu/screen.js?v=be9cf71930","menu/home.js?v=be9cf71930","menu/daily.js?v=be9cf71930","menu/ride.js?v=be9cf71930","menu/photos.js?v=be9cf71930","menu/move.js?v=be9cf71930","menu/backup.js?v=be9cf71930","menu/main-menu.js?v=be9cf71930","menu/wishes.js?v=be9cf71930","menu/menu.js?v=be9cf71930","menu/seasons.js?v=be9cf71930","menu/shop.js?v=be9cf71930","menu/unlocks.js?v=be9cf71930","play/game.js?v=be9cf71930","play/main.js?v=be9cf71930","manifest.webmanifest","icon-180.png","icon-512.png"];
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
