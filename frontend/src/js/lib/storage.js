// Small wrappers around localStorage / sessionStorage that never throw
// (private windows and blocked storage just return null).

function make(area) {
  return {
    get(key, fallback = null) {
      try {
        const raw = window[area].getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window[area].setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        window[area].removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}

export const store = make("localStorage");
export const session = make("sessionStorage");
