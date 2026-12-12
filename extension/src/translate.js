/* Yodayo Extra Settings — assisted translation.
 *
 * User flow: [🌐 on the message] → copy "prompt + message" → translate in their own AI → paste → apply.
 * "Apply" automates what used to be done by hand: ⋯ → Edit → replace the text → ✓.
 * It also fixes the long-text case (the ✓ ended up off-screen under a giant textarea).
 */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;
  const { el, t } = YX;

  // Yodayo's icons (heroicons). Buttons are recognised by the shape of their <path>, not by CSS classes.
  const DOTS_D = 'M6.75 12a.75.75 0 1 1-1.5 0';
  const CHECK_D = 'm4.5 12.75 6 6 9-13.5';
  const X_D = 'M6 18 18 6M6 6l12 12';
  const PENCIL_D = 'm16.862 4.487'; // "pencil" icon of the Edit menu item
  const LIST_SEL = '[data-testid="virtuoso-item-list"]';
  const CARD_SEL = 'div.rounded-xl.border';

  class YXError extends Error {
    constructor(code, msg) { super(msg); this.code = code; }
  }

  const hasPath = (btn, d) => [...btn.querySelectorAll('path')].some((p) => (p.getAttribute('d') || '').startsWith(d));
  const findBtnByPath = (scope, d) => [...scope.querySelectorAll('button')].find((b) => hasPath(b, d)) || null;
  const itemOf = (card) => card.closest('[data-index]') || card.parentElement;
  const findEditTA = (scope) => [...scope.querySelectorAll('textarea')].find((ta) => !ta.placeholder) || null;

  /* ------------------------------------------------------------------ page styles */
  function ensureStyles() {
    if (document.getElementById('yx-page-css')) return;
    document.head.append(el('style', { id: 'yx-page-css', 'data-yx-own': 'css' }, `
      /* Long texts: the edit textarea no longer grows without limit, so the ✓ stays visible */
      textarea[data-yx-edit] { max-height: 38vh !important; overflow-y: auto !important; }
      .yx-tbtn { display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; padding:0;
                 border:0; background:transparent; cursor:pointer; opacity:.75; transition:opacity .15s, color .15s; }
      .yx-tbtn:hover { opacity:1; color: rgb(245,151,232) !important; }
      .yx-tbtn svg { width:18px; height:18px; }
      /* A message Yodayo doesn't let you edit: amber globe with a padlock */
      .yx-tbtn.yx-locked, .yx-tbtn.yx-locked:hover { opacity:1; color: rgb(232,145,24) !important; }
    `));
  }
  YX.onDispose(() => document.getElementById('yx-page-css')?.remove());

  /* ------------------------------------------------------------------ locating messages */
  const listEl = () => document.querySelector(LIST_SEL);

  function cards() {
    const list = listEl();
    if (!list) return [];
    return [...list.querySelectorAll(':scope > [data-index]')]
      .map((item) => item.querySelector(CARD_SEL))
      .filter(Boolean);
  }

  const authorOf = (card) => card.querySelector('a[href*="/tavern/characters/"]')?.textContent.trim() || '';
  const isCharacterCard = (card) => !!card.querySelector('a[href*="/tavern/characters/"]');

  function lastCharacterCard() {
    const all = cards();
    return [...all].reverse().find(isCharacterCard) || all[all.length - 1] || null;
  }

  const indexOfItem = (item) => item?.dataset.itemIndex ?? item?.dataset.index ?? null;
  const findItemByIndex = (index) => {
    const list = listEl();
    if (!list || index == null) return null;
    return list.querySelector(`:scope > [data-item-index="${index}"]`) || list.querySelector(`:scope > [data-index="${index}"]`);
  };

  function targetOf(card) {
    return { index: indexOfItem(itemOf(card)), author: authorOf(card) };
  }

  /** The card of the target message, if the list has it on screen right now. */
  const resolveCard = (target) => (target ? findItemByIndex(target.index)?.querySelector(CARD_SEL) || null : null);

  /** Yodayo only keeps the messages near the screen in the page: scroll until the wanted one is there again. */
  async function locate(target) {
    let card = resolveCard(target);
    if (card || !target || target.index == null) return card;
    const scroller = listEl()?.closest('[data-virtuoso-scroller], [data-testid="virtuoso-scroller"]');
    if (!scroller) return null;
    const want = Number(target.index);
    const start = scroller.scrollTop;
    let stuck = 0;
    for (let tries = 0; tries < 80 && stuck < 8; tries += 1) {
      const shown = [...(listEl()?.querySelectorAll(':scope > [data-index]') || [])].map((i) => Number(indexOfItem(i)));
      if (!shown.length) break;
      const dir = want < Math.min(...shown) ? -1 : want > Math.max(...shown) ? 1 : 0;
      const from = scroller.scrollTop;
      scroller.scrollTop = from + dir * Math.max(200, scroller.clientHeight * 0.8);
      await YX.sleep(140);
      card = resolveCard(target);
      if (card) {
        card.scrollIntoView({ block: 'nearest' });
        await YX.sleep(200);
        return resolveCard(target) || card;
      }
      stuck = scroller.scrollTop === from ? stuck + 1 : 0; // at the end, or waiting for older messages to load
    }
    scroller.scrollTop = start;
    return null;
  }

  /** false only when the page script saw that Yodayo offers no Edit for this message. */
  const isLocked = (card) => card?.getAttribute('data-yx-editable') === '0';
  /** Asks the page script to refresh the data-yx-editable marks. */
  const annotate = () => document.dispatchEvent(new CustomEvent('yx:annotate'));

  /* ------------------------------------------------------------------ reading a message's text */
  function inlineMd(node) {
    const parts = [];
    node.childNodes.forEach((ch) => {
      if (ch.nodeType === 3) { parts.push(ch.textContent); return; }
      if (ch.nodeType !== 1) return;
      if (ch.tagName === 'BR') { parts.push('\n'); return; }
      const inner = inlineMd(ch);
      const cls = typeof ch.className === 'string' ? ch.className : '';
      const italic = ch.tagName === 'EM' || ch.tagName === 'I' || /\bitalic\b/.test(cls);
      const bold = ch.tagName === 'STRONG' || ch.tagName === 'B' || /\bfont-(bold|semibold)\b/.test(cls);
      const text = inner.trim();
      if (!text) { parts.push(inner); return; }
      parts.push(italic ? `*${text}*` : bold ? `**${text}**` : inner);
    });
    // Sibling <span>s are separated by a CSS margin on screen; here they get a single space.
    let out = '';
    for (const p of parts) {
      if (out && !/\s$/.test(out) && !/^\s/.test(p)) out += ' ';
      out += p;
    }
    return out;
  }

  /** The message text in Yodayo's raw format (italics = *…*, dialogue with "…"). */
  function getMessageText(card) {
    const item = itemOf(card);
    const ta = findEditTA(item);
    if (ta) return ta.value;
    const box = card.querySelector('div[translate]') || card.querySelector('div.break-words');
    if (!box) return '';
    const paras = [...box.children].filter((c) => c.nodeType === 1);
    const lines = paras.length ? paras.map((p) => inlineMd(p).trim()) : [inlineMd(box).trim()];
    return lines.filter(Boolean).join('\n\n');
  }

  /* ------------------------------------------------------------------ prompt and cleaning */
  function buildPrompt(text) {
    const prompt = YX.getPrompt();
    const ph = YX.PLACEHOLDERS.find((p) => prompt.includes(p));
    return ph ? prompt.replace(ph, () => text) : `${prompt}\n${text}`;
  }

  /** Applies the user's rules to the pasted translation before it goes into Yodayo. */
  function clean(raw, g = YX.state.global) {
    let text = String(raw ?? '').replace(/\r\n?/g, '\n');
    if (g.unfence) {
      const m = /^\s*```[\w-]*\n([\s\S]*?)\n?```\s*$/.exec(text);
      if (m) text = m[1];
    }
    if (g.straightQuotes) text = text.replace(/[“”«»„]/g, '"');
    if (g.noEmDash) {
      // "Hi — she said" → "Hi, she said"; after . ? ! it is just removed; at the start of a line it is dropped.
      text = text.replace(/^[ \t]*—[ \t]*/gm, '').replace(/([.!?…]?)[ \t]*—[ \t]*/g, (m, end) => (end ? `${end} ` : ', '));
    }
    text = text.split('\n').map((l) => l.replace(/[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (g.wrapNarration) {
      text = text.split('\n').map((line) => {
        const s = line.trim();
        if (!s || /[*"]/.test(s) || !/[\p{L}\p{N}]/u.test(s)) return line;
        return `*${s}*`;
      }).join('\n');
    }
    return text;
  }

  /* ------------------------------------------------------------------ automating ⋯ → Edit → ✓ */
  const MENU_BTN_SEL = '[data-floating-ui-focusable] button';
  const EDIT_LABEL = /^\s*(edit|editar|modifier|bearbeiten|modifica|編集)\s*$/i;
  const isEditItem = (b) => EDIT_LABEL.test(b.textContent) || hasPath(b, PENCIL_D);
  /** Buttons of the open ⋯ menu (each menu item has an icon; the site's other floating UIs don't). */
  const menuButtons = () => {
    const b = [...document.querySelectorAll(MENU_BTN_SEL)].filter((x) => x.querySelector('svg'));
    return b.length >= 2 ? b : null;
  };

  async function closeMenu(dots) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await YX.sleep(150);
    if (menuButtons()) dots.click();
  }

  async function openEdit(card) {
    const index = indexOfItem(itemOf(card));
    const item = () => findItemByIndex(index) || itemOf(card); // the list may redraw the message at any moment
    let ta = findEditTA(item());
    if (ta) return ta;

    annotate();
    if (isLocked(card)) throw new YXError('NO_EDIT', t('err.locked'));

    const dots = findBtnByPath(card, DOTS_D) || card.querySelector('button[data-prevent-progress]');
    if (!dots) throw new YXError('NO_DOTS', t('err.noDots'));
    dots.click();

    const menu = await YX.waitFor(menuButtons, { timeout: 2500 });
    if (!menu) throw new YXError('NO_MENU', t('err.noMenu'));

    const edit = menu.find(isEditItem);
    if (!edit || edit.disabled) {
      const names = menu.map((b) => b.textContent.trim()).filter(Boolean).join(', ');
      await closeMenu(dots);
      throw new YXError('NO_EDIT', t('err.noEdit', { names }));
    }
    edit.click();
    ta = await YX.waitFor(() => findEditTA(item()), { timeout: 3500 });
    if (!ta) throw new YXError('NO_TEXTAREA', t('err.noTextarea'));
    return ta;
  }

  async function cancelEdit(card) {
    const index = indexOfItem(itemOf(card));
    const item = () => findItemByIndex(index) || itemOf(card);
    findBtnByPath(item(), X_D)?.click();
    await YX.waitFor(() => !findEditTA(item()), { timeout: 3000 });
  }

  /** Yodayo rejects any edit longer than 4096 characters (measured: 4096 saves, 4097 fails). */
  const MAX_LEN = 4096;
  // The site's error toast follows the site's language ("Couldn't edit this message" / "No se pudo editar este mensaje"),
  // so known wordings are matched, and any other new toast that shows up while the editor stays open counts too.
  const TOAST_SEL = '[role="alert"],[role="status"],[class*="toast" i]';
  const REJECT_TEXT = /couldn.?t edit|no se pudo editar|impossible de modifier|nicht bearbeitet|n[aã]o foi poss[ií]vel editar/i;
  const DISMISS_TEXT = /dismiss|cerrar|close|fermer|schlie|fechar/i;
  const toastNodes = () => [...document.querySelectorAll(TOAST_SEL)];
  const dismissToasts = (nodes) => nodes.forEach((toast) => {
    [...toast.querySelectorAll('button')].find((b) => DISMISS_TEXT.test(b.textContent))?.click();
  });
  const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

  /** Prompt asking the AI to shorten a translation that doesn't fit in Yodayo. */
  const buildShortenPrompt = (text) => t('prompt.shorten', { max: MAX_LEN - 200, text });

  let lastUndo = null;

  /** Replaces the message text. save=false leaves the editor open so the user presses the ✓. */
  async function applyText(card, text, { save = true, remember = true } = {}) {
    if (save && text.length > MAX_LEN) throw new YXError('TOO_LONG', t('err.tooLong', { n: text.length, max: MAX_LEN }));

    const index = indexOfItem(itemOf(card));
    const item = () => findItemByIndex(index) || itemOf(card);
    let ta = await openEdit(card);
    const before = ta.value;
    ta.focus({ preventScroll: true });
    YX.setReactValue(ta, text);
    await YX.sleep(180);
    ta = findEditTA(item()) || ta;
    if (ta.value !== text) { YX.setReactValue(ta, text); await YX.sleep(180); }
    const undoInfo = { chatId: YX.state.chatId, index, before, after: text };
    if (!save) {
      if (remember) lastUndo = undoInfo;
      return { before, saved: false, verified: null };
    }

    const ok = findBtnByPath(item(), CHECK_D);
    if (!ok) throw new YXError('NO_CHECK', t('err.noCheck'));
    const baseline = new Set(toastNodes());
    dismissToasts(toastNodes().filter((n) => REJECT_TEXT.test(n.textContent)));
    const t0 = performance.now();
    ok.click();
    const freshToasts = () => toastNodes().filter((n) => !baseline.has(n) && n.textContent.trim());
    const outcome = await YX.waitFor(() => {
      if (!findEditTA(item())) return 'closed'; // saved: the editor closes
      const fresh = freshToasts();
      if (fresh.some((n) => REJECT_TEXT.test(n.textContent))) return 'rejected';
      if (fresh.length && performance.now() - t0 > 1500) return 'rejected'; // some other error toast and the editor is still open
      return null;
    }, { timeout: 9000, interval: 100 });
    if (outcome === 'rejected') {
      const shown = freshToasts();
      await cancelEdit(card); // the message did not change: close the editor, the translation stays in the window
      dismissToasts(shown);
      throw new YXError('REJECTED', t('err.rejected', { n: text.length, max: MAX_LEN }));
    }
    if (!outcome) throw new YXError('SAVE_FAILED', t('err.saveFailed'));

    if (remember) lastUndo = undoInfo;
    // The message takes ~0.5 s to repaint with the new text: check that it really changed.
    const verified = !!(await YX.waitFor(() => norm(getMessageText(item().querySelector(CARD_SEL) || card)) === norm(text), { timeout: 3500, interval: 150 }));
    return { before, saved: true, verified };
  }

  // Undo only counts for the chat where it happened (the message index could match in another chat).
  const canUndo = () => !!lastUndo && lastUndo.chatId === YX.state.chatId;

  async function undoLast() {
    if (!canUndo()) throw new YXError('NO_UNDO', t('err.noUndo'));
    const card = await locate(lastUndo);
    if (!card) throw new YXError('NO_CARD', t('err.noCard'));
    const { before } = lastUndo;
    await applyText(card, before, { save: true, remember: false });
    lastUndo = null;
  }

  /* ------------------------------------------------------------------ 🌐 button on every message */
  const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const GLOBE = SVG_OPEN
    + '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z"/></svg>';
  // Smaller globe plus a padlock: this message can be read and copied, but not edited.
  const GLOBE_LOCKED = SVG_OPEN
    + '<circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h9"/><path d="M10 2.5c2.3 2.1 3.2 4.6 3.2 7"/><path d="M10 2.5C7.7 4.6 6.8 7.1 6.8 10s.9 5.4 3.2 7.5"/>'
    + '<path d="M15.5 15v-1.6a2.5 2.5 0 0 1 5 0V15"/><rect x="13.5" y="15" width="9" height="7.5" rx="1.5" fill="currentColor"/></svg>';

  /** Draws the button according to whether its message can be edited. Returns true if that changed. */
  function paintButton(btn, card, force = false) {
    const locked = String(isLocked(card));
    if (!force && btn.getAttribute('data-yx-locked') === locked) return false;
    const changed = btn.getAttribute('data-yx-locked') !== locked;
    btn.setAttribute('data-yx-locked', locked);
    btn.classList.toggle('yx-locked', locked === 'true');
    btn.innerHTML = locked === 'true' ? GLOBE_LOCKED : GLOBE;
    btn.title = locked === 'true' ? t('btn.translateLocked') : t('btn.translate');
    return changed;
  }

  function scan() {
    ensureStyles();
    const list = listEl();
    if (!list) return;
    annotate();
    let changed = false;
    for (const item of list.querySelectorAll(':scope > [data-index]')) {
      const card = item.querySelector(CARD_SEL);
      if (!card) continue;

      const ta = findEditTA(item);
      if (ta && !ta.hasAttribute('data-yx-edit')) ta.setAttribute('data-yx-edit', '1');

      const existing = card.querySelector('[data-yx-tbtn]');
      if (existing) { changed = paintButton(existing, card) || changed; continue; }
      const dots = findBtnByPath(card, DOTS_D);
      if (!dots) continue;
      const wrap = dots.closest('.drop-shadow') || dots.parentElement;
      const group = wrap?.parentElement;
      if (!group) continue;

      const btn = el('button', {
        type: 'button', class: 'yx-tbtn', 'data-yx-tbtn': '1', 'data-yx-own': 'btn', 'data-prevent-progress': 'true',
      });
      paintButton(btn, card);
      btn.style.color = getComputedStyle(wrap).color;
      btn.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); YX.ui?.openTranslate(card); });
      group.insertBefore(btn, wrap);
    }
    if (changed) YX.emit('lock-changed');
  }

  const retitle = () => document.querySelectorAll('[data-yx-tbtn]').forEach((b) => paintButton(b, b.closest(CARD_SEL), true));
  YX.bus.addEventListener('lang-changed', retitle);

  YX.onDispose(() => {
    document.querySelectorAll('[data-yx-tbtn]').forEach((b) => b.remove());
    document.querySelectorAll('textarea[data-yx-edit]').forEach((ta) => ta.removeAttribute('data-yx-edit'));
  });

  YX.translate = {
    YXError, MAX_LEN, scan, cards, lastCharacterCard, targetOf, resolveCard, locate, isLocked, authorOf,
    getMessageText, buildPrompt, buildShortenPrompt, clean, openEdit, cancelEdit, applyText, undoLast, canUndo,
  };
})();
