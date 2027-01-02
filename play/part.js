// Ein Teil des Spiels. Jeder Teil hat eine Aufgabe und erreicht die anderen über diese Zugänge.
class Part {
  constructor(game) {
    this.game = game;
  }
  $(id) {
    return document.getElementById(id);
  }
}
for (const name of [
  'save',
  'level',
  'progress',
  'sound',
  'sfx',
  'music',
  'gfx',
  'world',
  'screen',
  'match',
  'backup',
  'move',
  'boosters',
  'rainbow',
  'companions',
  'lessons',
  'coach',
  'home',
  'daily',
  'ride',
  'photos',
  'ranking',
  'season',
  'seasons',
  'main',
  'wishes',
  'menu',
  'shop',
  'unlocks',
  'chest',
  'quality'
])
  Object.defineProperty(Part.prototype, name, {
    get() {
      return this.game[name];
    }
  });
