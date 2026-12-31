// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-2d7860e17f',
  FILES = ["./","fonts.css?v=2d7860e17f","three.min.js?v=2d7860e17f","texts/language.js?v=2d7860e17f","texts/en.js?v=2d7860e17f","texts/fr.js?v=2d7860e17f","texts/es.js?v=2d7860e17f","rules/rng.js?v=2d7860e17f","rules/picture.js?v=2d7860e17f","rules/photo.js?v=2d7860e17f","rules/track.js?v=2d7860e17f","rules/board.js?v=2d7860e17f","rules/queue.js?v=2d7860e17f","rules/bosses.js?v=2d7860e17f","rules/level-plan.js?v=2d7860e17f","rules/level-builder.js?v=2d7860e17f","rules/level.js?v=2d7860e17f","rules/endless.js?v=2d7860e17f","rules/simulator.js?v=2d7860e17f","rules/photo-tuner.js?v=2d7860e17f","play/season.js?v=2d7860e17f","graphics/shapes.js?v=2d7860e17f","graphics/materials.js?v=2d7860e17f","graphics/gfx-blocks.js?v=2d7860e17f","graphics/boss-models.js?v=2d7860e17f","graphics/pet-models.js?v=2d7860e17f","graphics/gfx-portal.js?v=2d7860e17f","graphics/gfx-boss.js?v=2d7860e17f","graphics/gfx-dolls.js?v=2d7860e17f","graphics/gfx-effects.js?v=2d7860e17f","graphics/gfx-studio.js?v=2d7860e17f","graphics/gfx.js?v=2d7860e17f","graphics/items.js?v=2d7860e17f","island/statues.js?v=2d7860e17f","island/residents.js?v=2d7860e17f","island/scenery.js?v=2d7860e17f","island/world.js?v=2d7860e17f","play/part.js?v=2d7860e17f","sound/music.js?v=2d7860e17f","sound/sound.js?v=2d7860e17f","sound/sfx.js?v=2d7860e17f","graphics/chest.js?v=2d7860e17f","play/save.js?v=2d7860e17f","play/vault.js?v=2d7860e17f","play/boosters.js?v=2d7860e17f","play/rainbow.js?v=2d7860e17f","play/companions.js?v=2d7860e17f","play/progress.js?v=2d7860e17f","play/match.js?v=2d7860e17f","play/lessons.js?v=2d7860e17f","play/coach.js?v=2d7860e17f","play/input.js?v=2d7860e17f","play/quality.js?v=2d7860e17f","menu/painter.js?v=2d7860e17f","menu/screen.js?v=2d7860e17f","menu/home.js?v=2d7860e17f","menu/daily.js?v=2d7860e17f","menu/ride.js?v=2d7860e17f","menu/photos.js?v=2d7860e17f","menu/move.js?v=2d7860e17f","menu/backup.js?v=2d7860e17f","menu/main-menu.js?v=2d7860e17f","menu/wishes.js?v=2d7860e17f","menu/menu.js?v=2d7860e17f","menu/seasons.js?v=2d7860e17f","menu/shop.js?v=2d7860e17f","menu/unlocks.js?v=2d7860e17f","play/game.js?v=2d7860e17f","play/main.js?v=2d7860e17f","manifest.webmanifest","icon-180.png","icon-512.png"];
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
