// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-64230488d4',
  FILES = ["./","fonts.css?v=64230488d4","three.min.js?v=64230488d4","texts/language.js?v=64230488d4","texts/en.js?v=64230488d4","texts/fr.js?v=64230488d4","texts/es.js?v=64230488d4","rules/rng.js?v=64230488d4","rules/gallery.js?v=64230488d4","rules/picture.js?v=64230488d4","rules/photo.js?v=64230488d4","rules/track.js?v=64230488d4","rules/board.js?v=64230488d4","rules/queue.js?v=64230488d4","rules/bosses.js?v=64230488d4","rules/level-plan.js?v=64230488d4","rules/level-builder.js?v=64230488d4","rules/level.js?v=64230488d4","rules/endless.js?v=64230488d4","rules/simulator.js?v=64230488d4","rules/photo-tuner.js?v=64230488d4","play/season.js?v=64230488d4","graphics/shapes.js?v=64230488d4","graphics/materials.js?v=64230488d4","graphics/gfx-blocks.js?v=64230488d4","graphics/boss-models.js?v=64230488d4","graphics/pet-models.js?v=64230488d4","graphics/more-pets.js?v=64230488d4","graphics/gfx-portal.js?v=64230488d4","graphics/gfx-boss.js?v=64230488d4","graphics/gfx-dolls.js?v=64230488d4","graphics/gfx-effects.js?v=64230488d4","graphics/gfx-studio.js?v=64230488d4","graphics/gfx.js?v=64230488d4","graphics/more-items.js?v=64230488d4","graphics/items.js?v=64230488d4","island/more-lands.js?v=64230488d4","island/more-activities.js?v=64230488d4","island/statues.js?v=64230488d4","island/residents.js?v=64230488d4","island/scenery.js?v=64230488d4","island/world.js?v=64230488d4","play/part.js?v=64230488d4","sound/music.js?v=64230488d4","sound/sound.js?v=64230488d4","sound/sfx.js?v=64230488d4","graphics/chest.js?v=64230488d4","play/save.js?v=64230488d4","play/vault.js?v=64230488d4","play/boosters.js?v=64230488d4","play/rainbow.js?v=64230488d4","play/companions.js?v=64230488d4","play/progress.js?v=64230488d4","play/match.js?v=64230488d4","play/lessons.js?v=64230488d4","play/coach.js?v=64230488d4","play/input.js?v=64230488d4","play/quality.js?v=64230488d4","menu/painter.js?v=64230488d4","menu/screen.js?v=64230488d4","menu/home.js?v=64230488d4","menu/daily.js?v=64230488d4","menu/ride.js?v=64230488d4","menu/photos.js?v=64230488d4","menu/move.js?v=64230488d4","menu/backup.js?v=64230488d4","menu/main-menu.js?v=64230488d4","menu/wishes.js?v=64230488d4","menu/menu.js?v=64230488d4","menu/seasons.js?v=64230488d4","menu/shop.js?v=64230488d4","menu/unlocks.js?v=64230488d4","play/game.js?v=64230488d4","play/main.js?v=64230488d4","manifest.webmanifest","icon-180.png","icon-512.png"];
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
