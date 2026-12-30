// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-69b3fb44f1',
  FILES = ["./","fonts.css?v=69b3fb44f1","three.min.js?v=69b3fb44f1","texts/language.js?v=69b3fb44f1","texts/en.js?v=69b3fb44f1","texts/fr.js?v=69b3fb44f1","texts/es.js?v=69b3fb44f1","rules/rng.js?v=69b3fb44f1","rules/picture.js?v=69b3fb44f1","rules/photo.js?v=69b3fb44f1","rules/track.js?v=69b3fb44f1","rules/board.js?v=69b3fb44f1","rules/queue.js?v=69b3fb44f1","rules/bosses.js?v=69b3fb44f1","rules/level-plan.js?v=69b3fb44f1","rules/level-builder.js?v=69b3fb44f1","rules/level.js?v=69b3fb44f1","rules/endless.js?v=69b3fb44f1","rules/simulator.js?v=69b3fb44f1","rules/photo-tuner.js?v=69b3fb44f1","play/season.js?v=69b3fb44f1","graphics/shapes.js?v=69b3fb44f1","graphics/materials.js?v=69b3fb44f1","graphics/gfx-blocks.js?v=69b3fb44f1","graphics/boss-models.js?v=69b3fb44f1","graphics/pet-models.js?v=69b3fb44f1","graphics/gfx-boss.js?v=69b3fb44f1","graphics/gfx-dolls.js?v=69b3fb44f1","graphics/gfx-effects.js?v=69b3fb44f1","graphics/gfx-studio.js?v=69b3fb44f1","graphics/gfx.js?v=69b3fb44f1","graphics/items.js?v=69b3fb44f1","island/statues.js?v=69b3fb44f1","island/residents.js?v=69b3fb44f1","island/scenery.js?v=69b3fb44f1","island/world.js?v=69b3fb44f1","play/part.js?v=69b3fb44f1","sound/music.js?v=69b3fb44f1","sound/sound.js?v=69b3fb44f1","sound/sfx.js?v=69b3fb44f1","graphics/chest.js?v=69b3fb44f1","play/save.js?v=69b3fb44f1","play/vault.js?v=69b3fb44f1","play/boosters.js?v=69b3fb44f1","play/rainbow.js?v=69b3fb44f1","play/companions.js?v=69b3fb44f1","play/progress.js?v=69b3fb44f1","play/match.js?v=69b3fb44f1","play/lessons.js?v=69b3fb44f1","play/coach.js?v=69b3fb44f1","play/input.js?v=69b3fb44f1","play/quality.js?v=69b3fb44f1","menu/painter.js?v=69b3fb44f1","menu/screen.js?v=69b3fb44f1","menu/home.js?v=69b3fb44f1","menu/daily.js?v=69b3fb44f1","menu/ride.js?v=69b3fb44f1","menu/photos.js?v=69b3fb44f1","menu/move.js?v=69b3fb44f1","menu/backup.js?v=69b3fb44f1","menu/main-menu.js?v=69b3fb44f1","menu/wishes.js?v=69b3fb44f1","menu/menu.js?v=69b3fb44f1","menu/seasons.js?v=69b3fb44f1","menu/shop.js?v=69b3fb44f1","menu/unlocks.js?v=69b3fb44f1","play/game.js?v=69b3fb44f1","play/main.js?v=69b3fb44f1","manifest.webmanifest","icon-180.png","icon-512.png"];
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
