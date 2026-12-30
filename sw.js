// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-ed25a96086',
  FILES = ["./","fonts.css?v=ed25a96086","three.min.js?v=ed25a96086","texts/language.js?v=ed25a96086","texts/en.js?v=ed25a96086","texts/fr.js?v=ed25a96086","texts/es.js?v=ed25a96086","rules/rng.js?v=ed25a96086","rules/picture.js?v=ed25a96086","rules/photo.js?v=ed25a96086","rules/track.js?v=ed25a96086","rules/board.js?v=ed25a96086","rules/queue.js?v=ed25a96086","rules/bosses.js?v=ed25a96086","rules/level-plan.js?v=ed25a96086","rules/level-builder.js?v=ed25a96086","rules/level.js?v=ed25a96086","rules/endless.js?v=ed25a96086","rules/simulator.js?v=ed25a96086","rules/photo-tuner.js?v=ed25a96086","play/season.js?v=ed25a96086","graphics/shapes.js?v=ed25a96086","graphics/materials.js?v=ed25a96086","graphics/gfx-blocks.js?v=ed25a96086","graphics/boss-models.js?v=ed25a96086","graphics/pet-models.js?v=ed25a96086","graphics/gfx-boss.js?v=ed25a96086","graphics/gfx-dolls.js?v=ed25a96086","graphics/gfx-effects.js?v=ed25a96086","graphics/gfx-studio.js?v=ed25a96086","graphics/gfx.js?v=ed25a96086","graphics/items.js?v=ed25a96086","island/statues.js?v=ed25a96086","island/residents.js?v=ed25a96086","island/scenery.js?v=ed25a96086","island/world.js?v=ed25a96086","play/part.js?v=ed25a96086","sound/music.js?v=ed25a96086","sound/sound.js?v=ed25a96086","sound/sfx.js?v=ed25a96086","graphics/chest.js?v=ed25a96086","play/save.js?v=ed25a96086","play/vault.js?v=ed25a96086","play/boosters.js?v=ed25a96086","play/rainbow.js?v=ed25a96086","play/companions.js?v=ed25a96086","play/progress.js?v=ed25a96086","play/match.js?v=ed25a96086","play/lessons.js?v=ed25a96086","play/coach.js?v=ed25a96086","play/input.js?v=ed25a96086","play/quality.js?v=ed25a96086","menu/painter.js?v=ed25a96086","menu/screen.js?v=ed25a96086","menu/home.js?v=ed25a96086","menu/daily.js?v=ed25a96086","menu/ride.js?v=ed25a96086","menu/photos.js?v=ed25a96086","menu/move.js?v=ed25a96086","menu/backup.js?v=ed25a96086","menu/main-menu.js?v=ed25a96086","menu/wishes.js?v=ed25a96086","menu/menu.js?v=ed25a96086","menu/seasons.js?v=ed25a96086","menu/shop.js?v=ed25a96086","menu/unlocks.js?v=ed25a96086","play/game.js?v=ed25a96086","play/main.js?v=ed25a96086","manifest.webmanifest","icon-180.png","icon-512.png"];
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
