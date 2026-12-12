/* Yodayo Extra Settings — startup: detects the current chat (Yodayo is a SPA) and keeps everything applied. */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;

  let currentChat; // undefined = not loaded yet
  let loading = false;

  async function syncRoute() {
    const id = YX.chatId();
    if (id === currentChat || loading) return;
    loading = true;
    try {
      currentChat = id;
      await YX.loadChat(id);
    } finally {
      loading = false;
    }
  }

  function refresh() {
    if (!YX.state.chatId) return;
    YX.visuals.apply();
    YX.translate.scan();
    YX.ui.scanPictures();
  }
  const refreshSoon = YX.debounce(refresh, 120);

  // 1) DOM changes (React renders new messages, switches character, etc.)
  const mo = new MutationObserver(refreshSoon);
  mo.observe(document.body, { childList: true, subtree: true });
  YX.onDispose(() => mo.disconnect());

  // 2) Navigation between chats without a page reload
  const onNav = () => { syncRoute().then(refreshSoon); };
  if (window.navigation && window.navigation.addEventListener) {
    window.navigation.addEventListener('navigatesuccess', onNav);
    YX.onDispose(() => window.navigation.removeEventListener('navigatesuccess', onNav));
  }
  window.addEventListener('popstate', onNav);
  YX.onDispose(() => window.removeEventListener('popstate', onNav));

  // 3) Safety net: every 1.5 s re-check the route and re-apply (everything is idempotent)
  const timer = setInterval(() => { syncRoute().then(refresh); }, 1500);
  YX.onDispose(() => clearInterval(timer));

  // The page script reads the "instant replies" switch from <html>.
  const paintInstant = () => document.documentElement.setAttribute('data-yx-instant', YX.state.global.instant === false ? 'off' : 'on');
  YX.bus.addEventListener('chat-loaded', paintInstant);
  YX.bus.addEventListener('settings-changed', paintInstant);
  YX.onDispose(() => document.documentElement.removeAttribute('data-yx-instant'));

  // 4) Changes made from another Yodayo tab (ignore the ones we just wrote ourselves)
  YX.store.onChange((keys) => {
    if (Date.now() - (YX.lastSelfWrite || 0) < 2000) return;
    const id = YX.state.chatId;
    if (id && keys.some((k) => k === 'cfg' || k.endsWith(id) || k.includes(`:${id}`))) {
      YX.loadChat(id).then(refreshSoon);
    }
  });

  YX.ui.mount();
  syncRoute().then(refresh);
})();
