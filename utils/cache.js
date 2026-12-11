const store = new Map();

export function cacheGet(key, maxAgeMs = 15000) {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > maxAgeMs) {
    store.delete(key);
    return null;
  }
  return hit.value;
}

export function cacheSet(key, value) {
  store.set(key, { value, at: Date.now() });
}

export function cacheClear(prefix = '') {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
