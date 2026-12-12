/* Yodayo Extra Settings — core: utilities, storage and per-chat state.
 * All modules share the global namespace globalThis.__YX (the content script's isolated world).
 */
(() => {
  'use strict';

  // If the scripts are injected again (hot reload / manual tests), clean up the previous instance first.
  const prev = globalThis.__YX;
  if (prev && typeof prev.dispose === 'function') {
    try { prev.dispose(); } catch (e) { /* noop */ }
  }

  const YX = (globalThis.__YX = { version: '1.3.0', _disposers: [] });
  YX.onDispose = (fn) => YX._disposers.push(fn);
  YX.dispose = () => {
    YX._disposers.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* noop */ } });
    delete globalThis.__YX;
  };

  /* ------------------------------------------------------------------ utilities */
  YX.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  YX.waitFor = async (fn, { timeout = 3000, interval = 50 } = {}) => {
    const t0 = performance.now();
    for (;;) {
      const v = fn();
      if (v) return v;
      if (performance.now() - t0 > timeout) return null;
      await YX.sleep(interval);
    }
  };

  YX.debounce = (fn, ms) => {
    let t;
    const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
    d.cancel = () => clearTimeout(t);
    return d;
  };

  YX.log = (...a) => console.debug('[Yodayo Extra Settings]', ...a);

  /** UUID of the current chat (only on /tavern/chat/<uuid>) or null. */
  YX.chatId = () => {
    const m = location.pathname.match(/\/tavern\/chat\/([0-9a-f-]{8,})/i);
    return m ? m[1].toLowerCase() : null;
  };

  /** Element builder: el('div', {class:'x', onclick: fn}, child1, 'text'). */
  YX.el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return n;
  };

  /** Writes into a React-controlled input/textarea and notifies React of the change. */
  YX.setReactValue = (el, value) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };

  /** Copies text to the clipboard (with a fallback for when the modern API refuses). */
  YX.copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = YX.el('textarea', { style: { position: 'fixed', left: '-9999px', top: '0' } });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) { /* noop */ }
      ta.remove();
      return ok;
    }
  };

  /** Reads an image (File/Blob), downsizes it and returns it as a WebP data URL. */
  YX.imageToDataURL = async (file, { maxSide = 2560, quality = 0.9 } = {}) => {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    let url = canvas.toDataURL('image/webp', quality);
    if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/png'); // browsers without WebP encoding
    return { url, w, h };
  };

  /** Natural size of an image (cached). */
  const dimCache = new Map();
  YX.imageSize = (url) => {
    if (!dimCache.has(url)) {
      dimCache.set(url, new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight });
        im.onerror = () => resolve(null);
        im.src = url;
      }));
    }
    return dimCache.get(url);
  };

  /* ------------------------------------------------------------------ storage */
  const hasExt = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const LS = 'yx:'; // localStorage fallback, only used when testing outside an extension

  YX.store = {
    async get(key, fallback = null) {
      if (hasExt) {
        const r = await chrome.storage.local.get(key);
        return key in r ? r[key] : fallback;
      }
      try {
        const v = localStorage.getItem(LS + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    async set(key, value) {
      YX.lastSelfWrite = Date.now();
      if (hasExt) return chrome.storage.local.set({ [key]: value });
      localStorage.setItem(LS + key, JSON.stringify(value));
    },
    async remove(key) {
      YX.lastSelfWrite = Date.now();
      if (hasExt) return chrome.storage.local.remove(key);
      localStorage.removeItem(LS + key);
    },
    /** Listens for changes made from another tab. cb(changedKeys[]) */
    onChange(cb) {
      if (hasExt) {
        const h = (changes, area) => { if (area === 'local') cb(Object.keys(changes)); };
        chrome.storage.onChanged.addListener(h);
        YX.onDispose(() => chrome.storage.onChanged.removeListener(h));
      } else {
        const h = (e) => { if (e.key && e.key.startsWith(LS)) cb([e.key.slice(LS.length)]); };
        window.addEventListener('storage', h);
        YX.onDispose(() => window.removeEventListener('storage', h));
      }
    },
  };

  /* ------------------------------------------------------------------ settings */
  YX.defaultGlobal = () => ({
    lang: 'auto',         // 'auto' = browser language, or a code from src/locales
    prompt: null,         // null = the built-in prompt for the current language
    autoSave: true,       // after applying a translation, press the ✓ for you
    noEmDash: true,       // replace — with a comma
    straightQuotes: true, // “ ” → "
    wrapNarration: true,  // lines with no * or " → *line*
    unfence: true,        // strip ``` when you paste a code block
    instant: true,        // draw replies as they arrive (no typewriter, keeps going in a background tab)
  });

  // NOTE: the stored keys keep their original names ("fondo" = Spanish for "background") so that
  // settings saved by version 1.0.0 keep working.
  YX.defaultChat = () => ({
    fondo: { on: false, custom: false, fit: 'cover', zoom: 100, x: 50, y: 50 },
    chatImg: { on: false, custom: false, hidden: false, zoom: 100, x: 0, y: 0, flip: false },
  });

  const merge = (base, extra) => {
    const out = { ...base };
    for (const k of Object.keys(base)) {
      out[k] = (base[k] && typeof base[k] === 'object') ? { ...base[k], ...(extra?.[k] || {}) } : (extra && k in extra ? extra[k] : base[k]);
    }
    return out;
  };

  YX.cfg = {
    async loadGlobal() {
      const c = { ...YX.defaultGlobal(), ...(await YX.store.get('cfg', {})) };
      // A saved prompt identical to a built-in one just means "use the default for my language".
      if (c.prompt && YX.i18n?.isDefaultPrompt(c.prompt)) c.prompt = null;
      return c;
    },
    async saveGlobal(c) { await YX.store.set('cfg', c); },
    async loadChat(id) { return merge(YX.defaultChat(), await YX.store.get('chat:' + id, {})); },
    async saveChat(id, s) { await YX.store.set('chat:' + id, s); },
    getImage: (id, slot) => YX.store.get(`img:${id}:${slot}`, null),
    setImage: (id, slot, url) => YX.store.set(`img:${id}:${slot}`, url),
    clearImage: (id, slot) => YX.store.remove(`img:${id}:${slot}`),
  };

  /* ------------------------------------------------------------------ current chat state */
  YX.state = { chatId: null, chat: YX.defaultChat(), fondoImg: null, chatImgImg: null, global: YX.defaultGlobal() };
  YX.bus = new EventTarget();
  YX.emit = (name, detail) => YX.bus.dispatchEvent(new CustomEvent(name, { detail }));

  /** Loads the given chat's settings from storage and tells the modules. */
  YX.loadChat = async (id) => {
    // Load everything first, then assign at once so two chats' settings are never mixed.
    const global = await YX.cfg.loadGlobal();
    const chat = id ? await YX.cfg.loadChat(id) : YX.defaultChat();
    const fondoImg = id ? await YX.cfg.getImage(id, 'fondo') : null;
    const chatImgImg = id ? await YX.cfg.getImage(id, 'chat') : null;
    const langChanged = global.lang !== YX.state.global.lang;
    Object.assign(YX.state, { chatId: id, global, chat, fondoImg, chatImgImg });
    YX.emit('chat-loaded');
    if (langChanged) YX.emit('lang-changed');
  };

  // The id is saved together with the settings so a navigation during the debounce can't write to the wrong chat.
  let pending = null;
  const flush = () => {
    if (!pending) return;
    const { id, chat } = pending;
    pending = null;
    YX.cfg.saveChat(id, chat);
  };
  const saveChatDebounced = YX.debounce(flush, 250);

  /** Call after mutating YX.state.chat: saves (debounced) and repaints. */
  YX.chatChanged = () => {
    if (YX.state.chatId) pending = { id: YX.state.chatId, chat: YX.state.chat };
    saveChatDebounced();
    YX.emit('chat-changed');
  };
  YX.onDispose(() => { saveChatDebounced.cancel(); flush(); });
})();
