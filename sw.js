// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-8c5ce05a9b',
  FILES = ["./","fonts.css?v=8c5ce05a9b","three.min.js?v=8c5ce05a9b","texts/language.js?v=8c5ce05a9b","texts/en.js?v=8c5ce05a9b","texts/fr.js?v=8c5ce05a9b","texts/es.js?v=8c5ce05a9b","rules/rng.js?v=8c5ce05a9b","rules/gallery.js?v=8c5ce05a9b","rules/picture.js?v=8c5ce05a9b","rules/photo.js?v=8c5ce05a9b","rules/track.js?v=8c5ce05a9b","rules/board.js?v=8c5ce05a9b","rules/queue.js?v=8c5ce05a9b","rules/bosses.js?v=8c5ce05a9b","rules/level-plan.js?v=8c5ce05a9b","rules/level-builder.js?v=8c5ce05a9b","rules/level.js?v=8c5ce05a9b","rules/endless.js?v=8c5ce05a9b","rules/simulator.js?v=8c5ce05a9b","rules/photo-tuner.js?v=8c5ce05a9b","play/season.js?v=8c5ce05a9b","graphics/shapes.js?v=8c5ce05a9b","graphics/materials.js?v=8c5ce05a9b","graphics/gfx-blocks.js?v=8c5ce05a9b","graphics/boss-models.js?v=8c5ce05a9b","graphics/pet-models.js?v=8c5ce05a9b","graphics/more-pets.js?v=8c5ce05a9b","graphics/gfx-portal.js?v=8c5ce05a9b","graphics/gfx-boss.js?v=8c5ce05a9b","graphics/gfx-dolls.js?v=8c5ce05a9b","graphics/gfx-effects.js?v=8c5ce05a9b","graphics/gfx-studio.js?v=8c5ce05a9b","graphics/gfx.js?v=8c5ce05a9b","graphics/more-items.js?v=8c5ce05a9b","graphics/items.js?v=8c5ce05a9b","island/more-lands.js?v=8c5ce05a9b","island/more-activities.js?v=8c5ce05a9b","island/statues.js?v=8c5ce05a9b","island/residents.js?v=8c5ce05a9b","island/scenery.js?v=8c5ce05a9b","island/world.js?v=8c5ce05a9b","play/part.js?v=8c5ce05a9b","sound/music.js?v=8c5ce05a9b","sound/sound.js?v=8c5ce05a9b","sound/sfx.js?v=8c5ce05a9b","graphics/chest.js?v=8c5ce05a9b","play/save.js?v=8c5ce05a9b","play/vault.js?v=8c5ce05a9b","play/boosters.js?v=8c5ce05a9b","play/rainbow.js?v=8c5ce05a9b","play/companions.js?v=8c5ce05a9b","play/progress.js?v=8c5ce05a9b","play/match.js?v=8c5ce05a9b","play/lessons.js?v=8c5ce05a9b","play/coach.js?v=8c5ce05a9b","play/input.js?v=8c5ce05a9b","play/quality.js?v=8c5ce05a9b","menu/painter.js?v=8c5ce05a9b","menu/screen.js?v=8c5ce05a9b","menu/home.js?v=8c5ce05a9b","menu/daily.js?v=8c5ce05a9b","menu/ride.js?v=8c5ce05a9b","menu/ranking.js?v=8c5ce05a9b","menu/photos.js?v=8c5ce05a9b","menu/move.js?v=8c5ce05a9b","menu/backup.js?v=8c5ce05a9b","menu/main-menu.js?v=8c5ce05a9b","menu/wishes.js?v=8c5ce05a9b","menu/menu.js?v=8c5ce05a9b","menu/seasons.js?v=8c5ce05a9b","menu/shop.js?v=8c5ce05a9b","menu/unlocks.js?v=8c5ce05a9b","play/game.js?v=8c5ce05a9b","play/main.js?v=8c5ce05a9b","manifest.webmanifest","icon-180.png","icon-512.png"];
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
