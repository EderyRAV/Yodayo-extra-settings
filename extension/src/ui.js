/* Yodayo Extra Settings — interface: floating button, settings panel and translation window.
 * Everything lives inside a Shadow DOM so neither Yodayo's CSS (Tailwind) nor the site's hotkeys affect it.
 * The whole UI is rebuilt when the language changes (see rebuild()).
 */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;
  const { el, t } = YX;

  const CSS = `
:host{all:initial}
*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
[hidden]{display:none!important}
.fab{position:fixed;left:10px;top:50%;transform:translateY(-50%);pointer-events:auto;width:40px;height:40px;border-radius:12px;
  border:1px solid #3b2f45;background:rgba(17,20,28,.88);color:#f597e8;cursor:pointer;display:flex;align-items:center;
  justify-content:center;backdrop-filter:blur(6px);box-shadow:0 4px 14px rgba(0,0,0,.45);padding:0}
.fab svg{width:21px;height:21px}
.fab:hover,.fab.on{background:#f597e8;color:#17121c}
.box{position:fixed;pointer-events:auto;width:340px;max-height:calc(100vh - 24px);display:flex;flex-direction:column;
  background:rgba(17,20,28,.97);color:#e8eaf0;border:1px solid #2c3140;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.6);font-size:13px;overflow:hidden}
.head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #262b38;background:#171b25;user-select:none;cursor:move}
.ttl{font-weight:700;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:11px;color:#8b93a7;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x{border:0;background:transparent;color:#9aa3b5;font-size:15px;cursor:pointer;padding:2px 6px;border-radius:6px}
.x:hover{background:#2a2f3c;color:#fff}
.lang{background:#20263a;color:#e8eaf0;border:1px solid #343a4b;border-radius:6px;padding:3px 4px;font-size:11.5px;cursor:pointer;max-width:98px}
.tabs{display:flex;gap:4px;padding:8px 10px 0;background:#171b25}
.tab{flex:1;border:0;border-radius:8px 8px 0 0;background:transparent;color:#9aa3b5;padding:7px 4px;font-weight:600;cursor:pointer;font-size:12.5px}
.tab.on{background:rgba(17,20,28,.97);color:#f597e8}
.body{padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.sec{display:flex;flex-direction:column;gap:9px;padding:10px;border:1px solid #262b38;border-radius:10px;background:#141821}
.row{display:grid;grid-template-columns:78px 1fr 44px;align-items:center;gap:8px}
.row .lbl{color:#b6bdcd;font-size:12px}
.row output{color:#e8eaf0;font-variant-numeric:tabular-nums;text-align:right;font-size:12px}
input[type=range]{width:100%;accent-color:#f597e8;margin:0}
.chk{display:flex;align-items:flex-start;gap:8px;cursor:pointer;line-height:1.3}
.chk input{accent-color:#f597e8;margin-top:2px}
.btns{display:flex;flex-wrap:wrap;gap:6px}
.btn{border:1px solid #343a4b;background:#20263a;color:#e8eaf0;padding:7px 10px;border-radius:8px;cursor:pointer;font-weight:600;font-size:12.5px}
.btn:hover{background:#2b3350}
.btn.pri{background:#f597e8;border-color:#f597e8;color:#17121c}
.btn.pri:hover{background:#ffb3f1}
.btn.ghost{background:transparent}
.btn:disabled{opacity:.5;cursor:default}
.seg{display:flex;border:1px solid #343a4b;border-radius:8px;overflow:hidden}
.seg button{flex:1;border:0;background:#1a1f2d;color:#b6bdcd;padding:6px 4px;cursor:pointer;font-size:12px;font-weight:600}
.seg button.on{background:#f597e8;color:#17121c}
.thumb{position:relative;height:112px;border-radius:10px;border:1.5px dashed #3a4156;overflow:hidden;outline:0;display:flex;align-items:center;justify-content:center;
  background:repeating-conic-gradient(#1b2030 0 25%,#151926 0 50%) 0 0/16px 16px}
.thumb:focus,.thumb.drag{border-color:#f597e8}
.thumb img{max-width:100%;max-height:100%;object-fit:contain}
.thumb .tag{position:absolute;left:6px;bottom:6px;font-size:10.5px;background:rgba(0,0,0,.65);padding:2px 7px;border-radius:99px;color:#e8eaf0}
.thumb .empty{color:#6e768a;font-size:12px;text-align:center;padding:0 12px}
.note{font-size:11.5px;color:#8b93a7;line-height:1.4}
.ta{width:100%;resize:vertical;background:#0f1219;color:#e8eaf0;border:1px solid #2c3140;border-radius:8px;padding:8px;font-size:12.5px;line-height:1.4;font-family:ui-monospace,Consolas,monospace}
.ta:focus{outline:1px solid #f597e8;border-color:#f597e8}
.status{min-height:18px;font-size:12px;line-height:1.35;color:#b6bdcd}
.status.ok{color:#7be0a6}.status.err{color:#ff8f8f}.status.info{color:#9ec5ff}
.warn{font-size:12px;line-height:1.4;color:#ffd08a;background:rgba(232,145,24,.14);border:1px solid #e89118;border-radius:8px;padding:8px 10px}
.toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#20263a;color:#fff;border:1px solid #3a4156;padding:8px 14px;border-radius:10px;font-size:12.5px;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.5);max-width:80vw}
.toast.err{border-color:#ff8f8f}
`;

  // "Sliders" icon of the floating button
  const FAB_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'
    + '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';

  let host, root, fab, panel, pop, toastEl, toastTimer;
  let target = null; // message targeted by the translation window
  let syncs = [];
  const sync = () => syncs.forEach((fn) => { try { fn(); } catch (e) { YX.log('sync', e); } });

  /* ------------------------------------------------------------------ reusable pieces */
  function toast(msg, kind = 'ok') {
    toastEl.textContent = msg;
    toastEl.className = `toast ${kind === 'err' ? 'err' : ''}`;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, kind === 'err' ? 4500 : 2200);
  }

  function makeDraggable(box, handle) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, select')) return;
      const r = box.getBoundingClientRect();
      const dx = e.clientX - r.left;
      const dy = e.clientY - r.top;
      handle.setPointerCapture(e.pointerId);
      const move = (ev) => {
        box.style.left = `${Math.max(0, Math.min(window.innerWidth - 80, ev.clientX - dx))}px`;
        box.style.top = `${Math.max(0, Math.min(window.innerHeight - 40, ev.clientY - dy))}px`;
        box.style.right = 'auto';
      };
      const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
    });
  }

  function toggle(label, get, set) {
    const input = el('input', { type: 'checkbox' });
    input.addEventListener('change', () => set(input.checked));
    syncs.push(() => { input.checked = !!get(); });
    return el('label', { class: 'chk' }, input, el('span', { text: label }));
  }

  function slider(label, min, max, get, set, unit = '') {
    const out = el('output');
    const input = el('input', { type: 'range', min, max, step: 1 });
    input.addEventListener('input', () => { set(Number(input.value)); out.textContent = `${input.value}${unit}`; });
    syncs.push(() => { input.value = get(); out.textContent = `${get()}${unit}`; });
    return el('div', { class: 'row' }, el('span', { class: 'lbl', text: label }), input, out);
  }

  function segmented(options, get, set) {
    const btns = options.map(([value, text]) => {
      const b = el('button', { type: 'button', text });
      b.addEventListener('click', () => set(value));
      return [value, b];
    });
    syncs.push(() => btns.forEach(([v, b]) => b.classList.toggle('on', get() === v)));
    return el('div', { class: 'seg' }, btns.map(([, b]) => b));
  }

  /* ------------------------------------------------------------------ user images */
  const slotInfo = (slot) => (slot === 'fondo'
    ? { cfg: () => YX.state.chat.fondo, img: () => YX.state.fondoImg, set: (u) => { YX.state.fondoImg = u; }, max: 2560 }
    : { cfg: () => YX.state.chat.chatImg, img: () => YX.state.chatImgImg, set: (u) => { YX.state.chatImgImg = u; }, max: 2048 });

  async function setSlotImage(slot, file) {
    const id = YX.state.chatId;
    if (!id) return;
    try {
      const info = slotInfo(slot);
      const { url } = await YX.imageToDataURL(file, { maxSide: info.max });
      await YX.cfg.setImage(id, slot === 'fondo' ? 'fondo' : 'chat', url);
      info.set(url);
      Object.assign(info.cfg(), { custom: true, on: true });
      if (slot === 'chat') YX.state.chat.chatImg.hidden = false;
      YX.chatChanged();
      sync();
      toast(t('toast.imageSaved'));
    } catch (e) {
      YX.log('image', e);
      toast(t('toast.imageError'), 'err');
    }
  }

  async function clearSlotImage(slot) {
    const id = YX.state.chatId;
    if (!id) return;
    const info = slotInfo(slot);
    await YX.cfg.clearImage(id, slot === 'fondo' ? 'fondo' : 'chat');
    info.set(null);
    info.cfg().custom = false;
    YX.chatChanged();
    sync();
    toast(t('toast.imageRestored'));
  }

  async function pasteImage(slot) {
    try {
      const items = await navigator.clipboard.read();
      for (const it of items) {
        const type = it.types.find((ty) => ty.startsWith('image/'));
        if (type) { await setSlotImage(slot, await it.getType(type)); return; }
      }
      toast(t('toast.noClipImage'), 'err');
    } catch (e) {
      toast(t('toast.clipDenied'), 'err');
    }
  }

  function imageSlot(slot, emptyText) {
    const isF = slot === 'fondo';
    const img = el('img', { alt: '', draggable: 'false' });
    const tag = el('span', { class: 'tag' });
    const empty = el('span', { class: 'empty', text: emptyText });
    const thumb = el('div', { class: 'thumb', tabindex: '0', title: t('slot.hint') }, img, empty, tag);
    const file = el('input', { type: 'file', accept: 'image/*', hidden: true });
    file.addEventListener('change', () => { const f = file.files[0]; file.value = ''; if (f) setSlotImage(slot, f); });

    const imgFrom = (list) => [...(list || [])].find((f) => f.type.startsWith('image/'));
    thumb.addEventListener('dragover', (e) => { e.preventDefault(); thumb.classList.add('drag'); });
    thumb.addEventListener('dragleave', () => thumb.classList.remove('drag'));
    thumb.addEventListener('drop', (e) => {
      e.preventDefault(); thumb.classList.remove('drag');
      const f = imgFrom(e.dataTransfer.files); if (f) setSlotImage(slot, f);
    });
    thumb.addEventListener('paste', (e) => {
      const f = imgFrom(e.clipboardData.files);
      if (f) { e.preventDefault(); setSlotImage(slot, f); }
    });

    const bDel = el('button', { class: 'btn ghost', text: t('slot.remove'), onclick: () => clearSlotImage(slot) });
    syncs.push(() => {
      const info = slotInfo(slot);
      const mine = info.cfg().custom && info.img();
      const orig = isF ? YX.visuals.origFondoUrl() : YX.visuals.origChatImgUrl();
      const src = mine || orig;
      if (src) img.setAttribute('src', src); else img.removeAttribute('src');
      img.hidden = !src;
      empty.hidden = !!src;
      tag.hidden = !src;
      tag.textContent = mine ? t('slot.mine') : t('slot.original');
      bDel.hidden = !mine;
    });
    return el('div', { class: 'sec' }, thumb,
      el('div', { class: 'btns' },
        el('button', { class: 'btn pri', text: t('slot.upload'), onclick: () => file.click() }),
        el('button', { class: 'btn', text: t('slot.paste'), onclick: () => pasteImage(slot) }),
        bDel, file));
  }

  /* ------------------------------------------------------------------ buttons on the chat's generated pictures */
  const GENERATED = '[data-testid="virtuoso-item-list"] img[src*="text-to-images"]';
  const PICTURE_CSS = `
    .yx-picbar{position:absolute;left:6px;right:6px;bottom:6px;display:flex;flex-wrap:wrap;gap:4px;z-index:1}
    .yx-picbtn{border:1px solid rgba(245,151,232,.75);background:rgba(17,20,28,.84);color:#fff;border-radius:8px;padding:3px 8px;
      font:600 11.5px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
    .yx-picbtn:hover{background:#f597e8;color:#17121c}
    .yx-picbtn:disabled{opacity:.6;cursor:default}
  `;
  const removePictureBars = () => document.querySelectorAll('.yx-picbar').forEach((n) => n.remove());

  async function usePicture(slot, img, button) {
    button.disabled = true;
    try {
      const res = await fetch(img.src, { credentials: 'omit' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await setSlotImage(slot, await res.blob());
    } catch (e) {
      YX.log('picture', e);
      toast(t('toast.imageError'), 'err');
    } finally {
      button.disabled = false;
    }
  }

  function scanPictures() {
    if (!YX.state.chatId) return;
    if (!document.getElementById('yx-picture-css')) {
      document.head.append(el('style', { id: 'yx-picture-css', 'data-yx-own': 'css', text: PICTURE_CSS }));
    }
    document.querySelectorAll(GENERATED).forEach((img) => {
      const frame = img.parentElement;
      if (frame.querySelector(':scope > .yx-picbar')) return;
      const button = (slot, label) => {
        const b = el('button', { type: 'button', class: 'yx-picbtn', text: label });
        b.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation(); // the picture itself opens a viewer
          usePicture(slot, frame.querySelector('img'), b);
        });
        return b;
      };
      frame.append(el('div', { class: 'yx-picbar', 'data-yx-own': 'btn' },
        button('fondo', t('pic.background')), button('chat', t('pic.chatImage'))));
    });
  }

  /* ------------------------------------------------------------------ settings panel */
  const saveGlobal = () => YX.cfg.saveGlobal(YX.state.global);
  const touch = () => YX.chatChanged();

  function buildPanel() {
    const f = () => YX.state.chat.fondo;
    const c = () => YX.state.chat.chatImg;

    const paneFondo = el('div', { class: 'body' },
      el('div', { class: 'sec' }, toggle(t('bg.customize'), () => f().on, (v) => { f().on = v; touch(); })),
      imageSlot('fondo', t('bg.empty')),
      el('div', { class: 'sec' },
        segmented([['cover', t('fit.cover')], ['contain', t('fit.contain')], ['fill', t('fit.fill')]], () => f().fit, (v) => { f().fit = v; f().on = true; touch(); sync(); }),
        slider(t('slider.zoom'), 50, 300, () => f().zoom, (v) => { f().zoom = v; f().on = true; touch(); }, '%'),
        slider(t('slider.x'), 0, 100, () => f().x, (v) => { f().x = v; f().on = true; touch(); }, '%'),
        slider(t('slider.y'), 0, 100, () => f().y, (v) => { f().y = v; f().on = true; touch(); }, '%'),
        el('button', { class: 'btn ghost', text: t('common.reset'), onclick: () => { Object.assign(f(), { fit: 'cover', zoom: 100, x: 50, y: 50 }); touch(); sync(); } })));

    const paneImg = el('div', { class: 'body' },
      el('div', { class: 'sec' },
        toggle(t('img.customize'), () => c().on, (v) => { c().on = v; touch(); }),
        toggle(t('img.hide'), () => c().hidden, (v) => { c().hidden = v; if (v) c().on = true; touch(); sync(); })),
      imageSlot('chat', t('img.empty')),
      el('div', { class: 'sec' },
        slider(t('slider.zoom'), 20, 300, () => c().zoom, (v) => { c().zoom = v; c().on = true; touch(); }, '%'),
        slider(t('slider.x'), -100, 100, () => c().x, (v) => { c().x = v; c().on = true; touch(); }, '%'),
        slider(t('slider.y'), -100, 100, () => c().y, (v) => { c().y = v; c().on = true; touch(); }, '%'),
        toggle(t('img.flip'), () => c().flip, (v) => { c().flip = v; c().on = true; touch(); }),
        el('button', { class: 'btn ghost', text: t('common.reset'), onclick: () => { Object.assign(c(), { zoom: 100, x: 0, y: 0, flip: false }); touch(); sync(); } })));

    const promptTa = el('textarea', { class: 'ta', rows: '8', spellcheck: 'false' });
    promptTa.addEventListener('change', () => {
      const v = promptTa.value;
      // Text identical to a built-in prompt = "use the default for my language"; anything else is the user's own.
      YX.state.global.prompt = (!v.trim() || YX.i18n.isDefaultPrompt(v)) ? null : v;
      saveGlobal();
      sync();
    });
    syncs.push(() => { promptTa.value = YX.getPrompt(); });
    const g = () => YX.state.global;
    const gt = (label, key) => toggle(label, () => g()[key], (v) => { g()[key] = v; saveGlobal(); sync(); });
    const undoBtn = el('button', { class: 'btn ghost', text: t('tr.undoLast'), onclick: async () => {
      try { await YX.translate.undoLast(); toast(t('toast.undone')); } catch (e) { toast(e.message, 'err'); }
      sync();
    } });
    syncs.push(() => { undoBtn.disabled = !YX.translate.canUndo(); });

    const placeholder = YX.PLACEHOLDERS.find((p) => t('prompt.default').includes(p)) || YX.PLACEHOLDERS[0];
    const paneTr = el('div', { class: 'body' },
      el('div', { class: 'sec' },
        el('div', { class: 'note', text: t('tr.note', { placeholder, max: YX.translate.MAX_LEN }) }),
        promptTa,
        el('button', { class: 'btn ghost', text: t('tr.restorePrompt'), onclick: () => { g().prompt = null; saveGlobal(); sync(); toast(t('toast.promptRestored')); } })),
      el('div', { class: 'sec' },
        gt(t('tr.autoSave'), 'autoSave'),
        gt(t('tr.noEmDash'), 'noEmDash'),
        gt(t('tr.straightQuotes'), 'straightQuotes'),
        gt(t('tr.wrapNarration'), 'wrapNarration'),
        gt(t('tr.unfence'), 'unfence')),
      el('div', { class: 'btns' },
        el('button', { class: 'btn pri', text: t('tr.translateLast'), onclick: () => openTranslate(YX.translate.lastCharacterCard()) }),
        undoBtn));

    const exportStatus = el('div', { class: 'status' });
    const exportBtn = el('button', { class: 'btn pri', text: t('x.export') });
    exportBtn.addEventListener('click', async () => {
      const say = (msg, kind) => { exportStatus.textContent = msg; exportStatus.className = `status ${kind}`; };
      exportBtn.disabled = true;
      say(t('x.exporting', { n: 0 }), 'info');
      try {
        const r = await YX.exporter.exportChat((n) => say(t('x.exporting', { n }), 'info'));
        say(t('x.exported', { file: r.fileName, n: r.count }), 'ok');
      } catch (e) {
        say(e.message || String(e), 'err');
      } finally {
        exportBtn.disabled = false;
      }
    });
    const paneExtras = el('div', { class: 'body' },
      el('div', { class: 'sec' }, toggle(t('x.instant'), () => g().instant !== false, (v) => { g().instant = v; saveGlobal(); YX.emit('settings-changed'); })),
      el('div', { class: 'sec' }, el('div', { class: 'note', text: t('x.exportNote') }), exportBtn, exportStatus));

    const panes = { fondo: paneFondo, chat: paneImg, tr: paneTr, extras: paneExtras };
    const tabBtns = {};
    const tabs = el('div', { class: 'tabs' });
    const show = (name) => {
      Object.entries(panes).forEach(([k, p]) => { p.hidden = k !== name; });
      Object.entries(tabBtns).forEach(([k, b]) => b.classList.toggle('on', k === name));
      try { sessionStorage.setItem('yx-tab', name); } catch (e) { /* noop */ }
    };
    [['fondo', t('tab.background')], ['chat', t('tab.chatImage')], ['tr', t('tab.translate')], ['extras', t('tab.extras')]].forEach(([k, label]) => {
      tabBtns[k] = el('button', { class: 'tab', text: label, onclick: () => show(k) });
      tabs.append(tabBtns[k]);
    });

    const subtitle = el('div', { class: 'sub' });
    syncs.push(() => { subtitle.textContent = YX.state.chatId ? t('panel.sub', { id: YX.state.chatId.slice(0, 8) }) : ''; });

    // Language selector: "Automatic" follows the browser language.
    const langSel = el('select', { class: 'lang', title: t('lang.label') },
      el('option', { value: 'auto', text: t('lang.auto') }),
      YX.i18n.languages().map(([code, name]) => el('option', { value: code, text: name })));
    langSel.addEventListener('change', () => YX.setLang(langSel.value));
    syncs.push(() => { langSel.value = YX.state.global.lang || 'auto'; });

    const closeBtn = el('button', { class: 'x', text: '✕', title: t('common.close'), onclick: () => { box.hidden = true; fab.classList.remove('on'); } });
    const head = el('div', { class: 'head' },
      el('div', { style: { flex: '1', minWidth: '0' } }, el('div', { class: 'ttl', text: `Yodayo Extra Settings v${YX.version}` }), subtitle),
      langSel, closeBtn);
    const box = el('div', { class: 'box', style: { top: '70px', right: '12px' }, hidden: true }, head, tabs, paneFondo, paneImg, paneTr, paneExtras);
    makeDraggable(box, head);
    let initial = 'fondo';
    try { initial = sessionStorage.getItem('yx-tab') || 'fondo'; } catch (e) { /* noop */ }
    show(panes[initial] ? initial : 'fondo');
    return { box, show };
  }

  /* ------------------------------------------------------------------ translation window */
  function buildPop() {
    const title = el('div', { class: 'ttl', text: t('pop.title') });
    const status = el('div', { class: 'status' });
    const setStatus = (msg, kind = '') => { status.textContent = msg; status.className = `status ${kind}`; };

    const btnCopy = el('button', { class: 'btn pri', text: t('pop.copy') });
    const ta = el('textarea', { class: 'ta', rows: '8', spellcheck: 'false', placeholder: t('pop.placeholder') });
    const counter = el('div', { class: 'note' });
    const btnShorten = el('button', { class: 'btn', text: t('pop.shorten'), hidden: true, title: t('pop.shortenTip', { max: YX.translate.MAX_LEN }) });
    const updateCounter = () => {
      const n = ta.value.length;
      const max = YX.translate.MAX_LEN;
      counter.textContent = t('pop.counter', { n: n.toLocaleString(), max: max.toLocaleString() });
      counter.style.color = n > max ? '#ff8f8f' : '';
      btnShorten.hidden = n <= max;
    };
    ta.addEventListener('input', updateCounter);
    btnShorten.addEventListener('click', async () => {
      const ok = await YX.copyText(YX.translate.buildShortenPrompt(ta.value));
      setStatus(ok ? t('pop.copiedShorten') : t('pop.copyFail'), ok ? 'ok' : 'err');
    });
    const btnApply = el('button', { class: 'btn pri' });
    const btnUndo = el('button', { class: 'btn ghost', text: t('pop.undo'), hidden: true });
    const auto = toggle(t('tr.autoSave'), () => YX.state.global.autoSave, (v) => { YX.state.global.autoSave = v; saveGlobal(); sync(); });
    syncs.push(() => { btnApply.textContent = YX.state.global.autoSave ? t('pop.apply') : t('pop.applyNoSave'); });

    // Shown before anything else when Yodayo won't let the translation be saved into the message.
    const warn = el('div', { class: 'warn', text: t('pop.locked'), hidden: true });
    let busy = false;
    let locked = false;
    const paintBusy = () => {
      btnCopy.disabled = busy;
      btnUndo.disabled = busy;
      btnApply.disabled = busy || locked;
    };
    const setBusy = (b) => { busy = b; paintBusy(); };
    syncs.push(() => {
      const card = YX.translate.resolveCard(target);
      if (card) locked = YX.translate.isLocked(card);
      else if (!target) locked = false;
      warn.hidden = !locked;
      paintBusy();
    });

    /** The target message, scrolling to it if the list has dropped it from the page. */
    async function findTarget() {
      if (!YX.translate.resolveCard(target)) setStatus(t('pop.finding'), 'info');
      const card = await YX.translate.locate(target);
      if (!card) setStatus(t('pop.msgNotFound'), 'err');
      return card;
    }

    btnCopy.addEventListener('click', async () => {
      const card = await findTarget();
      if (!card) return;
      const text = YX.translate.getMessageText(card);
      if (!text) return setStatus(t('pop.cantRead'), 'err');
      const ok = await YX.copyText(YX.translate.buildPrompt(text));
      setStatus(ok ? t('pop.copied', { n: text.length }) : t('pop.copyFail'), ok ? 'ok' : 'err');
    });

    async function run(raw) {
      if (busy || locked) return;
      const card = await findTarget();
      if (!card) return;
      const cleaned = YX.translate.clean(raw);
      if (!cleaned.trim()) return setStatus(t('pop.empty'), 'err');
      ta.value = cleaned;
      updateCounter();
      setBusy(true);
      setStatus(t('pop.opening'), 'info');
      try {
        const r = await YX.translate.applyText(card, cleaned, { save: YX.state.global.autoSave });
        if (!r.saved) setStatus(t('pop.inEditor'), cleaned.length > YX.translate.MAX_LEN ? 'err' : 'ok');
        else if (r.verified === false) setStatus(t('pop.unverified'), 'info');
        else setStatus(t('pop.saved'), 'ok');
      } catch (e) {
        setStatus(e.message || String(e), 'err');
      } finally {
        setBusy(false);
        btnUndo.hidden = !YX.translate.canUndo();
        sync();
      }
    }

    btnApply.addEventListener('click', () => run(ta.value));
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(ta.value); } });
    btnUndo.addEventListener('click', async () => {
      setBusy(true);
      setStatus(t('pop.restoring'), 'info');
      try { await YX.translate.undoLast(); setStatus(t('pop.restored'), 'ok'); } catch (e) { setStatus(e.message, 'err'); }
      setBusy(false);
      btnUndo.hidden = !YX.translate.canUndo();
    });

    const closeBtn = el('button', { class: 'x', text: '✕', title: t('common.close'), onclick: () => { box.hidden = true; } });
    const head = el('div', { class: 'head' }, title, closeBtn);
    // The window sits on the left (over the image) so it doesn't cover the message being translated.
    const box = el('div', { class: 'box', style: { top: '70px', left: '64px' }, hidden: true },
      head,
      el('div', { class: 'body' },
        warn, btnCopy, ta, counter,
        el('div', { class: 'btns' }, btnApply, btnUndo, btnShorten),
        auto, status));
    makeDraggable(box, head);
    return { box, title, setStatus, ta, btnUndo, updateCounter };
  }

  function openTranslate(card) {
    if (!card) { toast(t('toast.noMessage'), 'err'); return; }
    target = YX.translate.targetOf(card);
    pop.title.textContent = target.author ? t('pop.titleBy', { author: target.author }) : t('pop.title');
    pop.ta.value = '';
    pop.updateCounter();
    pop.setStatus(t('pop.hint'));
    pop.btnUndo.hidden = !YX.translate.canUndo();
    pop.box.hidden = false;
    sync();
  }

  /* ------------------------------------------------------------------ mounting */
  function build() {
    syncs = [];
    host = el('div', { id: 'yx-host', 'data-yx-own': 'ui' });
    host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;';
    root = host.attachShadow({ mode: 'open' });
    root.append(el('style', { text: CSS }));
    // Keys typed here must not trigger the page's hotkeys.
    ['keydown', 'keyup', 'keypress'].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));

    toastEl = el('div', { class: 'toast', hidden: true });
    pop = buildPop();
    panel = buildPanel();
    fab = el('button', { class: 'fab', title: t('fab.title'), hidden: !YX.state.chatId });
    fab.innerHTML = FAB_ICON;
    fab.addEventListener('click', () => {
      panel.box.hidden = !panel.box.hidden;
      fab.classList.toggle('on', !panel.box.hidden);
      sync();
    });
    root.append(fab, panel.box, pop.box, toastEl);
    document.documentElement.append(host);
    sync();
  }

  function mount() {
    build();
    YX.onDispose(() => { host?.remove(); removePictureBars(); document.getElementById('yx-picture-css')?.remove(); });
  }

  /** Redraws the whole UI (used when the language changes), keeping the panel open if it was. */
  function rebuild() {
    if (!host) return;
    const wasOpen = !panel.box.hidden;
    host.remove();
    build();
    if (wasOpen) { panel.box.hidden = false; fab.classList.add('on'); sync(); }
  }

  let shownChat = null;
  YX.bus.addEventListener('chat-loaded', () => {
    if (!host) return;
    if (shownChat !== YX.state.chatId) { // another chat: the translation window pointed at the previous chat's message
      shownChat = YX.state.chatId;
      target = null;
      pop.box.hidden = true;
    }
    fab.hidden = !YX.state.chatId;
    if (!YX.state.chatId) { panel.box.hidden = true; pop.box.hidden = true; fab.classList.remove('on'); }
    sync();
  });
  YX.bus.addEventListener('lang-changed', () => { rebuild(); removePictureBars(); scanPictures(); });
  YX.bus.addEventListener('lock-changed', () => { if (host && !pop.box.hidden) sync(); });

  YX.ui = { mount, sync, toast, openTranslate, scanPictures, isMounted: () => !!host?.isConnected };
})();
