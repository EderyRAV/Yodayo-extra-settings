/* Yodayo Extra Settings — per-chat background and chat image.
 *
 * Background = two <div> children of <main> with an inline background-image (one sharp, one with blur-xl).
 * Chat image = <img class="object-contain object-bottom"> inside a "pointer-events-none overflow-hidden" container.
 * See docs/yodayo-dom.md for notes on how the page is built.
 * (Internal names keep the original Spanish word "fondo" = background, because it is also the storage key.)
 */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;
  const { el } = YX;

  const cssUrl = (v) => {
    const m = /url\(\s*(["']?)(.*)\1\s*\)/.exec(v || '');
    return m ? m[2] : null;
  };
  const setImp = (n, prop, val) => {
    if (n.style.getPropertyValue(prop) !== val || n.style.getPropertyPriority(prop) !== 'important') {
      n.style.setProperty(prop, val, 'important');
    }
  };
  const LAYOUT_PROPS = ['background-size', 'background-position', 'background-repeat'];

  /* ============================================================== BACKGROUND */
  const fondoRec = new WeakMap(); // layer -> { orig: site's original url, mine: inline value we set ourselves }
  const watched = new WeakSet();
  const ro = new ResizeObserver(() => scheduleRelayout());
  YX.onDispose(() => ro.disconnect());

  function findFondoLayers() {
    const main = document.querySelector('main');
    if (!main) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const found = [...main.children].filter((n) => {
      if (n.nodeType !== 1 || n.hasAttribute('data-yx-own')) return false;
      const cs = getComputedStyle(n);
      return cs.position === 'absolute' && cs.backgroundImage.includes('url(')
        && n.offsetWidth >= vw * 0.9 && n.offsetHeight >= vh * 0.9;
    });
    if (!found.length) return { main, sharp: null, blur: null };
    const blur = found.find((n) => /blur/.test(getComputedStyle(n).filter)) || null;
    const sharp = found.find((n) => n !== blur) || null;
    return { main, sharp: sharp || blur, blur: sharp ? blur : null };
  }

  /** The site's original image URL for that layer (ignoring anything we set ourselves). */
  function origUrlOf(layer) {
    let rec = fondoRec.get(layer);
    const inline = layer.style.getPropertyValue('background-image');
    if (!rec || !rec.mine || inline !== rec.mine) {
      rec = { orig: cssUrl(inline || getComputedStyle(layer).backgroundImage), mine: null };
      fondoRec.set(layer, rec);
    }
    return rec.orig;
  }

  function restoreLayer(layer) {
    if (!layer) return;
    const rec = fondoRec.get(layer);
    if (rec && rec.mine && layer.style.getPropertyValue('background-image') === rec.mine && rec.orig) {
      layer.style.setProperty('background-image', `url("${rec.orig}")`); // React set it inline, so we give it back (not remove it)
    }
    LAYOUT_PROPS.forEach((p) => layer.style.removeProperty(p));
    fondoRec.delete(layer);
  }

  function ensureOwnFondo(main) {
    let own = main.querySelector(':scope > [data-yx-own="fondo"]');
    if (!own) {
      own = el('div', { 'data-yx-own': 'fondo', style: { position: 'absolute', inset: '0', zIndex: '-1', pointerEvents: 'none' } });
      main.prepend(own);
    }
    return own;
  }
  const removeOwn = (kind) => document.querySelectorAll(`[data-yx-own="${kind}"]`).forEach((n) => n.remove());

  async function layoutLayer(layer, url, f) {
    const dim = await YX.imageSize(url);
    const W = layer.clientWidth || window.innerWidth;
    const H = layer.clientHeight || window.innerHeight;
    const z = f.zoom / 100;
    let size;
    if (!dim || f.fit === 'fill') {
      size = `${(100 * z).toFixed(2)}% ${(100 * z).toFixed(2)}%`;
    } else {
      const base = f.fit === 'contain' ? Math.min(W / dim.w, H / dim.h) : Math.max(W / dim.w, H / dim.h);
      size = `${Math.round(dim.w * base * z)}px ${Math.round(dim.h * base * z)}px`;
    }
    setImp(layer, 'background-size', size);
    setImp(layer, 'background-position', `${f.x}% ${f.y}%`);
    setImp(layer, 'background-repeat', 'no-repeat');
  }

  let relayoutPending = false;
  function scheduleRelayout() {
    if (relayoutPending) return;
    relayoutPending = true;
    requestAnimationFrame(() => { relayoutPending = false; applyFondo(); });
  }

  let fondoRun = 0;
  async function applyFondo() {
    const run = ++fondoRun;
    const f = YX.state.chat.fondo;
    const custom = f.custom ? YX.state.fondoImg : null;
    const L = findFondoLayers();
    if (!L) return;

    let sharp = L.sharp;
    let blur = L.blur;
    if (!sharp && f.on && custom) { sharp = ensureOwnFondo(L.main); blur = null; }
    if (sharp && !sharp.hasAttribute('data-yx-own')) removeOwn('fondo');

    if (!f.on || !sharp) {
      restoreLayer(L.sharp);
      restoreLayer(L.blur);
      if (!f.on || !custom) removeOwn('fondo');
      return;
    }

    // First remember each site layer's original image; only then override it.
    const origSharp = sharp.hasAttribute('data-yx-own') ? null : origUrlOf(sharp);
    if (blur) origUrlOf(blur);
    const url = custom || origSharp;
    if (!url) return;

    const val = `url("${url}")`;
    for (const layer of [sharp, blur]) {
      if (!layer) continue;
      setImp(layer, 'background-image', val);
      const rec = fondoRec.get(layer) || { orig: null, mine: null };
      rec.mine = layer.style.getPropertyValue('background-image');
      fondoRec.set(layer, rec);
    }
    if (run !== fondoRun) return; // a newer call superseded this one
    await layoutLayer(sharp, url, f);
    if (!watched.has(sharp)) { watched.add(sharp); ro.observe(sharp); }
  }

  /* ============================================================== CHAT IMAGE */
  function findChatImg() {
    const img = document.querySelector('section img.object-contain.object-bottom:not([data-yx-img])');
    if (img) {
      const container = img.closest('.pointer-events-none') || img.parentElement;
      return { container, orig: img };
    }
    const container = document.querySelector('section .pointer-events-none.absolute.overflow-hidden');
    return container ? { container, orig: null } : null;
  }

  function ensureChatLayer(container) {
    let layer = container.querySelector(':scope > [data-yx-own="chat"]');
    if (!layer) {
      layer = el('div', {
        'data-yx-own': 'chat',
        style: { position: 'absolute', inset: '0', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', overflow: 'hidden', pointerEvents: 'none' },
      }, el('img', {
        'data-yx-img': '1', alt: '', draggable: 'false',
        style: { height: '100%', width: 'auto', maxWidth: 'none', objectFit: 'contain', objectPosition: 'bottom', transformOrigin: '50% 100%', userSelect: 'none' },
      }));
      container.append(layer);
    }
    return layer;
  }

  const showOrig = (orig) => orig && orig.style.removeProperty('visibility');
  const hideOrig = (orig) => orig && setImp(orig, 'visibility', 'hidden');

  function applyChatImg() {
    const c = YX.state.chat.chatImg;
    const found = findChatImg();
    if (!found) return;
    const { container, orig } = found;
    const own = () => container.querySelector(':scope > [data-yx-own="chat"]');

    if (!c.on) { showOrig(orig); own()?.remove(); return; }
    if (c.hidden) { hideOrig(orig); own()?.remove(); return; }

    const src = (c.custom && YX.state.chatImgImg) || orig?.src || null;
    if (!src) { own()?.remove(); return; }

    const layer = ensureChatLayer(container);
    const img = layer.firstElementChild;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    const tf = `translate(${c.x}%, ${c.y}%) scale(${c.zoom / 100}) scaleX(${c.flip ? -1 : 1})`;
    if (img.style.transform !== tf) img.style.transform = tf;
    hideOrig(orig);
  }

  /* ============================================================== API */
  function apply() {
    try { applyFondo(); } catch (e) { YX.log('fondo', e); }
    try { applyChatImg(); } catch (e) { YX.log('chatImg', e); }
  }

  /** Does this chat come with an original chat image? */
  const hasOrigChatImg = () => !!document.querySelector('section img.object-contain.object-bottom:not([data-yx-img])');
  /** URL of the original background image (for the panel thumbnail). */
  const origFondoUrl = () => {
    const L = findFondoLayers();
    return L && L.sharp && !L.sharp.hasAttribute('data-yx-own') ? origUrlOf(L.sharp) : null;
  };
  const origChatImgUrl = () => document.querySelector('section img.object-contain.object-bottom:not([data-yx-img])')?.src || null;

  function restoreAll() {
    const L = findFondoLayers();
    if (L) { restoreLayer(L.sharp); restoreLayer(L.blur); }
    removeOwn('fondo');
    const found = findChatImg();
    if (found) showOrig(found.orig);
    removeOwn('chat');
  }
  YX.onDispose(restoreAll);

  YX.visuals = { apply, restoreAll, hasOrigChatImg, origFondoUrl, origChatImgUrl };
  YX.bus.addEventListener('chat-changed', apply);
  YX.bus.addEventListener('chat-loaded', apply);
})();
