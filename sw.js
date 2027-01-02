// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-fdcf24cbcc',
  FILES = ["./","fonts.css?v=fdcf24cbcc","three.min.js?v=fdcf24cbcc","texts/language.js?v=fdcf24cbcc","texts/en.js?v=fdcf24cbcc","texts/fr.js?v=fdcf24cbcc","texts/es.js?v=fdcf24cbcc","rules/rng.js?v=fdcf24cbcc","rules/gallery.js?v=fdcf24cbcc","rules/picture.js?v=fdcf24cbcc","rules/photo.js?v=fdcf24cbcc","rules/track.js?v=fdcf24cbcc","rules/board.js?v=fdcf24cbcc","rules/queue.js?v=fdcf24cbcc","rules/bosses.js?v=fdcf24cbcc","rules/level-plan.js?v=fdcf24cbcc","rules/level-builder.js?v=fdcf24cbcc","rules/level.js?v=fdcf24cbcc","rules/endless.js?v=fdcf24cbcc","rules/simulator.js?v=fdcf24cbcc","rules/photo-tuner.js?v=fdcf24cbcc","play/season.js?v=fdcf24cbcc","graphics/shapes.js?v=fdcf24cbcc","graphics/materials.js?v=fdcf24cbcc","graphics/gfx-blocks.js?v=fdcf24cbcc","graphics/boss-models.js?v=fdcf24cbcc","graphics/pet-models.js?v=fdcf24cbcc","graphics/more-pets.js?v=fdcf24cbcc","graphics/gfx-portal.js?v=fdcf24cbcc","graphics/gfx-boss.js?v=fdcf24cbcc","graphics/gfx-dolls.js?v=fdcf24cbcc","graphics/gfx-effects.js?v=fdcf24cbcc","graphics/gfx-studio.js?v=fdcf24cbcc","graphics/gfx.js?v=fdcf24cbcc","graphics/more-items.js?v=fdcf24cbcc","graphics/items.js?v=fdcf24cbcc","island/more-lands.js?v=fdcf24cbcc","island/more-activities.js?v=fdcf24cbcc","island/statues.js?v=fdcf24cbcc","island/residents.js?v=fdcf24cbcc","island/scenery.js?v=fdcf24cbcc","island/world.js?v=fdcf24cbcc","play/part.js?v=fdcf24cbcc","sound/music.js?v=fdcf24cbcc","sound/sound.js?v=fdcf24cbcc","sound/sfx.js?v=fdcf24cbcc","graphics/chest.js?v=fdcf24cbcc","play/save.js?v=fdcf24cbcc","play/vault.js?v=fdcf24cbcc","play/boosters.js?v=fdcf24cbcc","play/rainbow.js?v=fdcf24cbcc","play/companions.js?v=fdcf24cbcc","play/progress.js?v=fdcf24cbcc","play/match.js?v=fdcf24cbcc","play/lessons.js?v=fdcf24cbcc","play/coach.js?v=fdcf24cbcc","play/input.js?v=fdcf24cbcc","play/quality.js?v=fdcf24cbcc","menu/painter.js?v=fdcf24cbcc","menu/screen.js?v=fdcf24cbcc","menu/home.js?v=fdcf24cbcc","menu/daily.js?v=fdcf24cbcc","menu/ride.js?v=fdcf24cbcc","menu/photos.js?v=fdcf24cbcc","menu/move.js?v=fdcf24cbcc","menu/backup.js?v=fdcf24cbcc","menu/main-menu.js?v=fdcf24cbcc","menu/wishes.js?v=fdcf24cbcc","menu/menu.js?v=fdcf24cbcc","menu/seasons.js?v=fdcf24cbcc","menu/shop.js?v=fdcf24cbcc","menu/unlocks.js?v=fdcf24cbcc","play/game.js?v=fdcf24cbcc","play/main.js?v=fdcf24cbcc","manifest.webmanifest","icon-180.png","icon-512.png"];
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
