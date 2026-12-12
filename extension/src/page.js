/* Yodayo Extra Settings — page script: runs in the page's own world (MAIN) from document_start.
 * It does the two things the isolated content script cannot do:
 *
 *  1. Instant replies. Yodayo "types" each reply one letter every 10 ms with setTimeout, and only
 *     takes the next piece of the stream when that animation ends. Browsers slow those timers down
 *     to about one per second in a background tab, so the reply stalls when you switch tabs.
 *     While a reply is being typed, the 10 ms timers run through a MessageChannel instead, which is
 *     neither delayed nor throttled.
 *  2. Tells the content script which messages Yodayo lets you edit (React's `isEditable` prop),
 *     by writing data-yx-editable="0|1" on each message card when asked.
 */
(() => {
  'use strict';
  if (window.__yxPage) return;

  const LIST_SEL = '[data-testid="virtuoso-item-list"]';
  // The site renders a message with translate="no" and this class only while it is being typed.
  const TYPING_SEL = `${LIST_SEL} .notranslate[translate="no"]`;
  const TYPING_DELAY = 10;

  /* ------------------------------------------------------------------ instant replies */
  const root = document.documentElement;
  // The content script writes "off" here when the user turns instant replies off.
  const instantOn = () => root.getAttribute('data-yx-instant') !== 'off';

  const realSet = window.setTimeout;
  const realClear = window.clearTimeout;
  const jobs = new Map();
  let lastId = 0; // our ids are negative: the browser's are positive, so they can never clash

  const channel = new MessageChannel();
  channel.port1.onmessage = ({ data: id }) => {
    const job = jobs.get(id);
    if (!job) return; // cleared before its turn
    jobs.delete(id);
    job();
  };

  window.setTimeout = function setTimeout(fn, ms, ...args) {
    if (ms === TYPING_DELAY && typeof fn === 'function' && instantOn() && document.querySelector(TYPING_SEL)) {
      lastId -= 1;
      jobs.set(lastId, () => fn(...args));
      channel.port2.postMessage(lastId);
      return lastId;
    }
    return realSet.call(window, fn, ms, ...args);
  };
  window.clearTimeout = function clearTimeout(id) {
    if (jobs.delete(id)) return;
    realClear.call(window, id);
  };

  /* ------------------------------------------------------------------ which messages can be edited */
  function editableOf(node) {
    const key = Object.keys(node).find((k) => k.startsWith('__reactFiber$'));
    let fiber = key && node[key];
    if (!fiber) return null;
    // React keeps two copies of every fiber: use the one that belongs to the tree on screen.
    let top = fiber;
    while (top.return) top = top.return;
    if (top.stateNode?.current && top.stateNode.current !== top) fiber = fiber.alternate || fiber;
    for (let depth = 0; fiber && depth < 30; depth += 1, fiber = fiber.return) {
      const value = fiber.memoizedProps?.isEditable;
      if (typeof value === 'boolean') return value;
    }
    return null; // unknown: the content script treats it as editable
  }

  const annotate = () => {
    for (const card of document.querySelectorAll(`${LIST_SEL} > [data-index] div.rounded-xl.border`)) {
      const value = editableOf(card);
      if (value === null) card.removeAttribute('data-yx-editable');
      else if (card.getAttribute('data-yx-editable') !== String(Number(value))) card.setAttribute('data-yx-editable', String(Number(value)));
    }
  };
  // Dispatched by the content script right before it reads the attribute (events are synchronous across worlds).
  document.addEventListener('yx:annotate', annotate);

  // Only used when the scripts are injected by hand while testing.
  window.__yxPage = {
    dispose() {
      window.setTimeout = realSet;
      window.clearTimeout = realClear;
      document.removeEventListener('yx:annotate', annotate);
      delete window.__yxPage;
    },
  };
})();
