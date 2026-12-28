// Start. Der Zugang für die Tests ist nur mit #test in der Adresse da.
{
  Language.use(Language.choose(navigator.languages));
  Language.current.apply(document);
  const game = new Game();
  game.run();
  if (location.hash === '#test') window.game = game;
}
