// Zweite Kopie des Spielstands in IndexedDB. Der gewöhnliche Speicher sagt nicht, ob etwas wirklich auf dem Gerät liegt,
// hier wartet der Browser mit dem Speichern, bis es dort angekommen ist.
class Vault {
  static NAME = 'glibber';
  static STORE = 'stand';

  static open() {
    return new Promise((ok, fail) => {
      const ask = indexedDB.open(Vault.NAME, 1);
      ask.onupgradeneeded = () => ask.result.createObjectStore(Vault.STORE);
      ask.onsuccess = () => ok(ask.result);
      ask.onerror = ask.onblocked = () => fail(ask.error);
    });
  }
  // Führt act mit dem Speicher aus. null, wenn der Browser das nicht erlaubt
  static async use(mode, act) {
    try {
      const db = await Vault.open();
      try {
        return await new Promise((ok, fail) => {
          const task = db.transaction(Vault.STORE, mode, { durability: 'strict' }),
            ask = act(task.objectStore(Vault.STORE));
          task.oncomplete = () => ok(ask.result);
          task.onerror = task.onabort = () => fail(task.error);
        });
      } finally {
        db.close();
      }
    } catch {
      return null; // dann bleibt es beim gewöhnlichen Speicher
    }
  }
  static put(text) {
    return Vault.use('readwrite', store => store.put(text, 'kopie'));
  }
  // Die Kopie als Spielstand oder null
  static async get() {
    try {
      const copy = JSON.parse(await Vault.use('readonly', store => store.get('kopie')));
      return Save.isObject(copy) && Number.isFinite(copy.xp) ? copy : null;
    } catch {
      return null;
    }
  }
}
