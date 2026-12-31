// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-764141124e',
  FILES = ["./","fonts.css?v=764141124e","three.min.js?v=764141124e","texts/language.js?v=764141124e","texts/en.js?v=764141124e","texts/fr.js?v=764141124e","texts/es.js?v=764141124e","rules/rng.js?v=764141124e","rules/picture.js?v=764141124e","rules/photo.js?v=764141124e","rules/track.js?v=764141124e","rules/board.js?v=764141124e","rules/queue.js?v=764141124e","rules/bosses.js?v=764141124e","rules/level-plan.js?v=764141124e","rules/level-builder.js?v=764141124e","rules/level.js?v=764141124e","rules/endless.js?v=764141124e","rules/simulator.js?v=764141124e","rules/photo-tuner.js?v=764141124e","play/season.js?v=764141124e","graphics/shapes.js?v=764141124e","graphics/materials.js?v=764141124e","graphics/gfx-blocks.js?v=764141124e","graphics/boss-models.js?v=764141124e","graphics/pet-models.js?v=764141124e","graphics/gfx-portal.js?v=764141124e","graphics/gfx-boss.js?v=764141124e","graphics/gfx-dolls.js?v=764141124e","graphics/gfx-effects.js?v=764141124e","graphics/gfx-studio.js?v=764141124e","graphics/gfx.js?v=764141124e","graphics/items.js?v=764141124e","island/statues.js?v=764141124e","island/residents.js?v=764141124e","island/scenery.js?v=764141124e","island/world.js?v=764141124e","play/part.js?v=764141124e","sound/music.js?v=764141124e","sound/sound.js?v=764141124e","sound/sfx.js?v=764141124e","graphics/chest.js?v=764141124e","play/save.js?v=764141124e","play/vault.js?v=764141124e","play/boosters.js?v=764141124e","play/rainbow.js?v=764141124e","play/companions.js?v=764141124e","play/progress.js?v=764141124e","play/match.js?v=764141124e","play/lessons.js?v=764141124e","play/coach.js?v=764141124e","play/input.js?v=764141124e","play/quality.js?v=764141124e","menu/painter.js?v=764141124e","menu/screen.js?v=764141124e","menu/home.js?v=764141124e","menu/daily.js?v=764141124e","menu/ride.js?v=764141124e","menu/photos.js?v=764141124e","menu/move.js?v=764141124e","menu/backup.js?v=764141124e","menu/main-menu.js?v=764141124e","menu/wishes.js?v=764141124e","menu/menu.js?v=764141124e","menu/seasons.js?v=764141124e","menu/shop.js?v=764141124e","menu/unlocks.js?v=764141124e","play/game.js?v=764141124e","play/main.js?v=764141124e","manifest.webmanifest","icon-180.png","icon-512.png"];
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
