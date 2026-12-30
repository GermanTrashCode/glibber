// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-0be73b3257',
  FILES = ["./","fonts.css?v=0be73b3257","three.min.js?v=0be73b3257","texts/language.js?v=0be73b3257","texts/en.js?v=0be73b3257","texts/fr.js?v=0be73b3257","texts/es.js?v=0be73b3257","rules/rng.js?v=0be73b3257","rules/picture.js?v=0be73b3257","rules/photo.js?v=0be73b3257","rules/track.js?v=0be73b3257","rules/board.js?v=0be73b3257","rules/queue.js?v=0be73b3257","rules/bosses.js?v=0be73b3257","rules/level-plan.js?v=0be73b3257","rules/level-builder.js?v=0be73b3257","rules/level.js?v=0be73b3257","rules/endless.js?v=0be73b3257","rules/simulator.js?v=0be73b3257","rules/photo-tuner.js?v=0be73b3257","play/season.js?v=0be73b3257","graphics/shapes.js?v=0be73b3257","graphics/materials.js?v=0be73b3257","graphics/gfx-blocks.js?v=0be73b3257","graphics/boss-models.js?v=0be73b3257","graphics/gfx-boss.js?v=0be73b3257","graphics/gfx-dolls.js?v=0be73b3257","graphics/gfx-effects.js?v=0be73b3257","graphics/gfx-studio.js?v=0be73b3257","graphics/gfx.js?v=0be73b3257","graphics/items.js?v=0be73b3257","island/statues.js?v=0be73b3257","island/residents.js?v=0be73b3257","island/scenery.js?v=0be73b3257","island/world.js?v=0be73b3257","play/part.js?v=0be73b3257","sound/music.js?v=0be73b3257","sound/sound.js?v=0be73b3257","sound/sfx.js?v=0be73b3257","graphics/chest.js?v=0be73b3257","play/save.js?v=0be73b3257","play/vault.js?v=0be73b3257","play/boosters.js?v=0be73b3257","play/companions.js?v=0be73b3257","play/progress.js?v=0be73b3257","play/match.js?v=0be73b3257","play/lessons.js?v=0be73b3257","play/coach.js?v=0be73b3257","play/input.js?v=0be73b3257","play/quality.js?v=0be73b3257","menu/painter.js?v=0be73b3257","menu/screen.js?v=0be73b3257","menu/home.js?v=0be73b3257","menu/daily.js?v=0be73b3257","menu/ride.js?v=0be73b3257","menu/photos.js?v=0be73b3257","menu/move.js?v=0be73b3257","menu/backup.js?v=0be73b3257","menu/main-menu.js?v=0be73b3257","menu/wishes.js?v=0be73b3257","menu/menu.js?v=0be73b3257","menu/seasons.js?v=0be73b3257","menu/shop.js?v=0be73b3257","menu/unlocks.js?v=0be73b3257","play/game.js?v=0be73b3257","play/main.js?v=0be73b3257","manifest.webmanifest","icon-180.png","icon-512.png"];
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
