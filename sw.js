// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-22137f50d0',
  FILES = ["./","fonts.css?v=22137f50d0","three.min.js?v=22137f50d0","texts/language.js?v=22137f50d0","texts/en.js?v=22137f50d0","texts/fr.js?v=22137f50d0","texts/es.js?v=22137f50d0","rules/rng.js?v=22137f50d0","rules/picture.js?v=22137f50d0","rules/photo.js?v=22137f50d0","rules/track.js?v=22137f50d0","rules/board.js?v=22137f50d0","rules/queue.js?v=22137f50d0","rules/bosses.js?v=22137f50d0","rules/level-plan.js?v=22137f50d0","rules/level-builder.js?v=22137f50d0","rules/level.js?v=22137f50d0","rules/endless.js?v=22137f50d0","rules/simulator.js?v=22137f50d0","rules/photo-tuner.js?v=22137f50d0","play/season.js?v=22137f50d0","graphics/shapes.js?v=22137f50d0","graphics/materials.js?v=22137f50d0","graphics/gfx-blocks.js?v=22137f50d0","graphics/boss-models.js?v=22137f50d0","graphics/gfx-boss.js?v=22137f50d0","graphics/gfx-dolls.js?v=22137f50d0","graphics/gfx-effects.js?v=22137f50d0","graphics/gfx-studio.js?v=22137f50d0","graphics/gfx.js?v=22137f50d0","graphics/items.js?v=22137f50d0","island/statues.js?v=22137f50d0","island/residents.js?v=22137f50d0","island/scenery.js?v=22137f50d0","island/world.js?v=22137f50d0","play/part.js?v=22137f50d0","sound/music.js?v=22137f50d0","sound/sound.js?v=22137f50d0","sound/sfx.js?v=22137f50d0","graphics/chest.js?v=22137f50d0","play/save.js?v=22137f50d0","play/boosters.js?v=22137f50d0","play/companions.js?v=22137f50d0","play/progress.js?v=22137f50d0","play/match.js?v=22137f50d0","play/lessons.js?v=22137f50d0","play/coach.js?v=22137f50d0","play/input.js?v=22137f50d0","play/quality.js?v=22137f50d0","menu/painter.js?v=22137f50d0","menu/screen.js?v=22137f50d0","menu/home.js?v=22137f50d0","menu/daily.js?v=22137f50d0","menu/ride.js?v=22137f50d0","menu/photos.js?v=22137f50d0","menu/backup.js?v=22137f50d0","menu/main-menu.js?v=22137f50d0","menu/wishes.js?v=22137f50d0","menu/menu.js?v=22137f50d0","menu/seasons.js?v=22137f50d0","menu/shop.js?v=22137f50d0","menu/unlocks.js?v=22137f50d0","play/game.js?v=22137f50d0","play/main.js?v=22137f50d0","manifest.webmanifest","icon-180.png","icon-512.png"];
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
