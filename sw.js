// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-c70a8005aa',
  FILES = ["./","fonts.css?v=c70a8005aa","three.min.js?v=c70a8005aa","texts/language.js?v=c70a8005aa","texts/en.js?v=c70a8005aa","texts/fr.js?v=c70a8005aa","texts/es.js?v=c70a8005aa","rules/rng.js?v=c70a8005aa","rules/picture.js?v=c70a8005aa","rules/photo.js?v=c70a8005aa","rules/track.js?v=c70a8005aa","rules/board.js?v=c70a8005aa","rules/queue.js?v=c70a8005aa","rules/bosses.js?v=c70a8005aa","rules/level-plan.js?v=c70a8005aa","rules/level-builder.js?v=c70a8005aa","rules/level.js?v=c70a8005aa","rules/endless.js?v=c70a8005aa","rules/simulator.js?v=c70a8005aa","rules/photo-tuner.js?v=c70a8005aa","play/season.js?v=c70a8005aa","graphics/shapes.js?v=c70a8005aa","graphics/materials.js?v=c70a8005aa","graphics/gfx-blocks.js?v=c70a8005aa","graphics/boss-models.js?v=c70a8005aa","graphics/pet-models.js?v=c70a8005aa","graphics/gfx-boss.js?v=c70a8005aa","graphics/gfx-dolls.js?v=c70a8005aa","graphics/gfx-effects.js?v=c70a8005aa","graphics/gfx-studio.js?v=c70a8005aa","graphics/gfx.js?v=c70a8005aa","graphics/items.js?v=c70a8005aa","island/statues.js?v=c70a8005aa","island/residents.js?v=c70a8005aa","island/scenery.js?v=c70a8005aa","island/world.js?v=c70a8005aa","play/part.js?v=c70a8005aa","sound/music.js?v=c70a8005aa","sound/sound.js?v=c70a8005aa","sound/sfx.js?v=c70a8005aa","graphics/chest.js?v=c70a8005aa","play/save.js?v=c70a8005aa","play/vault.js?v=c70a8005aa","play/boosters.js?v=c70a8005aa","play/rainbow.js?v=c70a8005aa","play/companions.js?v=c70a8005aa","play/progress.js?v=c70a8005aa","play/match.js?v=c70a8005aa","play/lessons.js?v=c70a8005aa","play/coach.js?v=c70a8005aa","play/input.js?v=c70a8005aa","play/quality.js?v=c70a8005aa","menu/painter.js?v=c70a8005aa","menu/screen.js?v=c70a8005aa","menu/home.js?v=c70a8005aa","menu/daily.js?v=c70a8005aa","menu/ride.js?v=c70a8005aa","menu/photos.js?v=c70a8005aa","menu/move.js?v=c70a8005aa","menu/backup.js?v=c70a8005aa","menu/main-menu.js?v=c70a8005aa","menu/wishes.js?v=c70a8005aa","menu/menu.js?v=c70a8005aa","menu/seasons.js?v=c70a8005aa","menu/shop.js?v=c70a8005aa","menu/unlocks.js?v=c70a8005aa","play/game.js?v=c70a8005aa","play/main.js?v=c70a8005aa","manifest.webmanifest","icon-180.png","icon-512.png"];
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
