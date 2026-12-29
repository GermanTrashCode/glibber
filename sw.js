// Erzeugt von tools/web.js: hält das Spiel für den Start ohne Netz bereit
const CACHE = 'glibber-fa0cf565f8',
  FILES = ["./","fonts.css?v=fa0cf565f8","three.min.js?v=fa0cf565f8","texts/language.js?v=fa0cf565f8","texts/en.js?v=fa0cf565f8","texts/fr.js?v=fa0cf565f8","texts/es.js?v=fa0cf565f8","rules/rng.js?v=fa0cf565f8","rules/picture.js?v=fa0cf565f8","rules/photo.js?v=fa0cf565f8","rules/track.js?v=fa0cf565f8","rules/board.js?v=fa0cf565f8","rules/queue.js?v=fa0cf565f8","rules/bosses.js?v=fa0cf565f8","rules/level-plan.js?v=fa0cf565f8","rules/level-builder.js?v=fa0cf565f8","rules/level.js?v=fa0cf565f8","rules/endless.js?v=fa0cf565f8","rules/simulator.js?v=fa0cf565f8","rules/photo-tuner.js?v=fa0cf565f8","play/season.js?v=fa0cf565f8","graphics/shapes.js?v=fa0cf565f8","graphics/materials.js?v=fa0cf565f8","graphics/gfx-blocks.js?v=fa0cf565f8","graphics/boss-models.js?v=fa0cf565f8","graphics/gfx-boss.js?v=fa0cf565f8","graphics/gfx-dolls.js?v=fa0cf565f8","graphics/gfx-effects.js?v=fa0cf565f8","graphics/gfx-studio.js?v=fa0cf565f8","graphics/gfx.js?v=fa0cf565f8","graphics/items.js?v=fa0cf565f8","island/statues.js?v=fa0cf565f8","island/residents.js?v=fa0cf565f8","island/scenery.js?v=fa0cf565f8","island/world.js?v=fa0cf565f8","play/part.js?v=fa0cf565f8","sound/music.js?v=fa0cf565f8","sound/sound.js?v=fa0cf565f8","sound/sfx.js?v=fa0cf565f8","graphics/chest.js?v=fa0cf565f8","play/save.js?v=fa0cf565f8","play/vault.js?v=fa0cf565f8","play/boosters.js?v=fa0cf565f8","play/companions.js?v=fa0cf565f8","play/progress.js?v=fa0cf565f8","play/match.js?v=fa0cf565f8","play/lessons.js?v=fa0cf565f8","play/coach.js?v=fa0cf565f8","play/input.js?v=fa0cf565f8","play/quality.js?v=fa0cf565f8","menu/painter.js?v=fa0cf565f8","menu/screen.js?v=fa0cf565f8","menu/home.js?v=fa0cf565f8","menu/daily.js?v=fa0cf565f8","menu/ride.js?v=fa0cf565f8","menu/photos.js?v=fa0cf565f8","menu/move.js?v=fa0cf565f8","menu/backup.js?v=fa0cf565f8","menu/main-menu.js?v=fa0cf565f8","menu/wishes.js?v=fa0cf565f8","menu/menu.js?v=fa0cf565f8","menu/seasons.js?v=fa0cf565f8","menu/shop.js?v=fa0cf565f8","menu/unlocks.js?v=fa0cf565f8","play/game.js?v=fa0cf565f8","play/main.js?v=fa0cf565f8","manifest.webmanifest","icon-180.png","icon-512.png"];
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
