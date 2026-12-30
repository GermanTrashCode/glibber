// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-b757848c66',
  FILES = ["./","fonts.css?v=b757848c66","three.min.js?v=b757848c66","texts/language.js?v=b757848c66","texts/en.js?v=b757848c66","texts/fr.js?v=b757848c66","texts/es.js?v=b757848c66","rules/rng.js?v=b757848c66","rules/picture.js?v=b757848c66","rules/photo.js?v=b757848c66","rules/track.js?v=b757848c66","rules/board.js?v=b757848c66","rules/queue.js?v=b757848c66","rules/bosses.js?v=b757848c66","rules/level-plan.js?v=b757848c66","rules/level-builder.js?v=b757848c66","rules/level.js?v=b757848c66","rules/endless.js?v=b757848c66","rules/simulator.js?v=b757848c66","rules/photo-tuner.js?v=b757848c66","play/season.js?v=b757848c66","graphics/shapes.js?v=b757848c66","graphics/materials.js?v=b757848c66","graphics/gfx-blocks.js?v=b757848c66","graphics/boss-models.js?v=b757848c66","graphics/pet-models.js?v=b757848c66","graphics/gfx-boss.js?v=b757848c66","graphics/gfx-dolls.js?v=b757848c66","graphics/gfx-effects.js?v=b757848c66","graphics/gfx-studio.js?v=b757848c66","graphics/gfx.js?v=b757848c66","graphics/items.js?v=b757848c66","island/statues.js?v=b757848c66","island/residents.js?v=b757848c66","island/scenery.js?v=b757848c66","island/world.js?v=b757848c66","play/part.js?v=b757848c66","sound/music.js?v=b757848c66","sound/sound.js?v=b757848c66","sound/sfx.js?v=b757848c66","graphics/chest.js?v=b757848c66","play/save.js?v=b757848c66","play/vault.js?v=b757848c66","play/boosters.js?v=b757848c66","play/rainbow.js?v=b757848c66","play/companions.js?v=b757848c66","play/progress.js?v=b757848c66","play/match.js?v=b757848c66","play/lessons.js?v=b757848c66","play/coach.js?v=b757848c66","play/input.js?v=b757848c66","play/quality.js?v=b757848c66","menu/painter.js?v=b757848c66","menu/screen.js?v=b757848c66","menu/home.js?v=b757848c66","menu/daily.js?v=b757848c66","menu/ride.js?v=b757848c66","menu/photos.js?v=b757848c66","menu/move.js?v=b757848c66","menu/backup.js?v=b757848c66","menu/main-menu.js?v=b757848c66","menu/wishes.js?v=b757848c66","menu/menu.js?v=b757848c66","menu/seasons.js?v=b757848c66","menu/shop.js?v=b757848c66","menu/unlocks.js?v=b757848c66","play/game.js?v=b757848c66","play/main.js?v=b757848c66","manifest.webmanifest","icon-180.png","icon-512.png"];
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
