// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-294c5d572a',
  FILES = ["./","fonts.css?v=294c5d572a","three.min.js?v=294c5d572a","texts/language.js?v=294c5d572a","texts/en.js?v=294c5d572a","texts/fr.js?v=294c5d572a","texts/es.js?v=294c5d572a","rules/rng.js?v=294c5d572a","rules/gallery.js?v=294c5d572a","rules/picture.js?v=294c5d572a","rules/photo.js?v=294c5d572a","rules/track.js?v=294c5d572a","rules/board.js?v=294c5d572a","rules/queue.js?v=294c5d572a","rules/bosses.js?v=294c5d572a","rules/level-plan.js?v=294c5d572a","rules/level-builder.js?v=294c5d572a","rules/level.js?v=294c5d572a","rules/endless.js?v=294c5d572a","rules/simulator.js?v=294c5d572a","rules/photo-tuner.js?v=294c5d572a","play/season.js?v=294c5d572a","graphics/shapes.js?v=294c5d572a","graphics/materials.js?v=294c5d572a","graphics/gfx-blocks.js?v=294c5d572a","graphics/boss-models.js?v=294c5d572a","graphics/pet-models.js?v=294c5d572a","graphics/more-pets.js?v=294c5d572a","graphics/gfx-portal.js?v=294c5d572a","graphics/gfx-boss.js?v=294c5d572a","graphics/gfx-dolls.js?v=294c5d572a","graphics/gfx-effects.js?v=294c5d572a","graphics/gfx-studio.js?v=294c5d572a","graphics/gfx.js?v=294c5d572a","graphics/more-items.js?v=294c5d572a","graphics/items.js?v=294c5d572a","island/more-lands.js?v=294c5d572a","island/more-activities.js?v=294c5d572a","island/statues.js?v=294c5d572a","island/residents.js?v=294c5d572a","island/scenery.js?v=294c5d572a","island/world.js?v=294c5d572a","play/part.js?v=294c5d572a","sound/music.js?v=294c5d572a","sound/sound.js?v=294c5d572a","sound/sfx.js?v=294c5d572a","graphics/chest.js?v=294c5d572a","play/save.js?v=294c5d572a","play/vault.js?v=294c5d572a","play/boosters.js?v=294c5d572a","play/rainbow.js?v=294c5d572a","play/companions.js?v=294c5d572a","play/progress.js?v=294c5d572a","play/match.js?v=294c5d572a","play/lessons.js?v=294c5d572a","play/coach.js?v=294c5d572a","play/input.js?v=294c5d572a","play/quality.js?v=294c5d572a","menu/painter.js?v=294c5d572a","menu/screen.js?v=294c5d572a","menu/home.js?v=294c5d572a","menu/daily.js?v=294c5d572a","menu/ride.js?v=294c5d572a","menu/ranking.js?v=294c5d572a","menu/photos.js?v=294c5d572a","menu/move.js?v=294c5d572a","menu/backup.js?v=294c5d572a","menu/main-menu.js?v=294c5d572a","menu/wishes.js?v=294c5d572a","menu/menu.js?v=294c5d572a","menu/seasons.js?v=294c5d572a","menu/shop.js?v=294c5d572a","menu/unlocks.js?v=294c5d572a","play/game.js?v=294c5d572a","play/main.js?v=294c5d572a","manifest.webmanifest","icon-180.png","icon-512.png"];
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
