// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-8c346af4a3',
  FILES = ["./","fonts.css?v=8c346af4a3","three.min.js?v=8c346af4a3","texts/language.js?v=8c346af4a3","texts/en.js?v=8c346af4a3","texts/fr.js?v=8c346af4a3","texts/es.js?v=8c346af4a3","rules/rng.js?v=8c346af4a3","rules/picture.js?v=8c346af4a3","rules/photo.js?v=8c346af4a3","rules/track.js?v=8c346af4a3","rules/board.js?v=8c346af4a3","rules/queue.js?v=8c346af4a3","rules/bosses.js?v=8c346af4a3","rules/level-plan.js?v=8c346af4a3","rules/level-builder.js?v=8c346af4a3","rules/level.js?v=8c346af4a3","rules/endless.js?v=8c346af4a3","rules/simulator.js?v=8c346af4a3","rules/photo-tuner.js?v=8c346af4a3","play/season.js?v=8c346af4a3","graphics/shapes.js?v=8c346af4a3","graphics/materials.js?v=8c346af4a3","graphics/gfx-blocks.js?v=8c346af4a3","graphics/boss-models.js?v=8c346af4a3","graphics/gfx-boss.js?v=8c346af4a3","graphics/gfx-dolls.js?v=8c346af4a3","graphics/gfx-effects.js?v=8c346af4a3","graphics/gfx-studio.js?v=8c346af4a3","graphics/gfx.js?v=8c346af4a3","graphics/items.js?v=8c346af4a3","island/statues.js?v=8c346af4a3","island/residents.js?v=8c346af4a3","island/scenery.js?v=8c346af4a3","island/world.js?v=8c346af4a3","play/part.js?v=8c346af4a3","sound/music.js?v=8c346af4a3","sound/sound.js?v=8c346af4a3","sound/sfx.js?v=8c346af4a3","graphics/chest.js?v=8c346af4a3","play/save.js?v=8c346af4a3","play/boosters.js?v=8c346af4a3","play/companions.js?v=8c346af4a3","play/progress.js?v=8c346af4a3","play/match.js?v=8c346af4a3","play/lessons.js?v=8c346af4a3","play/coach.js?v=8c346af4a3","play/input.js?v=8c346af4a3","play/quality.js?v=8c346af4a3","menu/painter.js?v=8c346af4a3","menu/screen.js?v=8c346af4a3","menu/home.js?v=8c346af4a3","menu/daily.js?v=8c346af4a3","menu/ride.js?v=8c346af4a3","menu/photos.js?v=8c346af4a3","menu/move.js?v=8c346af4a3","menu/backup.js?v=8c346af4a3","menu/main-menu.js?v=8c346af4a3","menu/wishes.js?v=8c346af4a3","menu/menu.js?v=8c346af4a3","menu/seasons.js?v=8c346af4a3","menu/shop.js?v=8c346af4a3","menu/unlocks.js?v=8c346af4a3","play/game.js?v=8c346af4a3","play/main.js?v=8c346af4a3","manifest.webmanifest","icon-180.png","icon-512.png"];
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
