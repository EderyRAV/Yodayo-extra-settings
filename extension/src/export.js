/* Yodayo Extra Settings — export the whole chat history to a JSON file.
 * It reads the same API the page uses (with your own session) and saves the file on your computer:
 * nothing is sent anywhere else.
 */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;
  const { t } = YX;

  const PAGE_SIZE = 50;
  const MAX_PAGES = 2000; // safety stop (100 000 messages)

  /** The API the page itself talks to (yodayo.com and moescape.ai use different hosts). */
  function apiBase() {
    const used = performance.getEntriesByType('resource')
      .map((r) => r.name)
      .find((u) => /^https:\/\/api\.[^/]+\/v1\/(users|chats|characters)/.test(u));
    if (used) return new URL(used).origin;
    return `https://api.${location.hostname.replace(/^www\./, '')}`;
  }

  async function getJson(url) {
    const res = await fetch(url, { credentials: 'include', headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(t('err.export', { status: res.status }));
    return res.json();
  }

  /** Every message of the chat (or of one of its branches), oldest first. */
  async function allMessages(base, chatId, branch, onProgress) {
    const path = branch ? `/v1/chats/${chatId}/branches/${branch}/messages` : `/v1/chats/${chatId}/messages`;
    const newestFirst = [];
    const seen = new Set();
    let offset = null;
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const query = new URLSearchParams({ limit: String(PAGE_SIZE), thumbnail_width: '90', texttoimage_width: '540' });
      if (offset) query.set('offset_uuid', offset);
      const data = await getJson(`${base}${path}?${query}`);
      const batch = (data.messages || []).filter((m) => !seen.has(m.uuid));
      if (!batch.length) break;
      batch.forEach((m) => { seen.add(m.uuid); newestFirst.push(m); });
      offset = batch[batch.length - 1].uuid;
      onProgress?.(newestFirst.length);
    }
    return newestFirst.reverse();
  }

  /** Every picture or video address found inside a value, whatever its exact shape is. */
  function mediaUrls(value, out = new Set()) {
    if (typeof value === 'string') {
      if (/^https?:\/\/\S+\.(png|jpe?g|webp|gif|avif|mp4|webm)(\?\S*)?$/i.test(value)) out.add(value);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach((v) => mediaUrls(v, out));
    }
    return out;
  }

  function shapeMessage(m, chat, userName) {
    const character = m.character || chat.characters?.find((c) => c.uuid === m.character_uuid) || null;
    const isUser = m.message_source === 'user';
    const out = {
      id: m.uuid,
      role: isUser ? 'user' : 'character',
      author: isUser ? userName : (character?.name || null),
      text: m.message || '',
      createdAt: m.created_at || null,
    };
    if (m.reasoning) out.reasoning = m.reasoning;
    if (m.rating) out.rating = m.rating;
    if (m.message_variations?.length > 1) {
      out.variations = m.message_variations.map((v) => ({ id: v.uuid, text: v.message || '', selected: v.uuid === m.uuid }));
    }
    const media = [...mediaUrls([m.text_to_image, m.input_photos, m.videos, m.video])];
    const fullSize = media.filter((url) => !url.includes('-resized/')); // skip the thumbnail of a picture we already list
    if (media.length) out.media = fullSize.length ? fullSize : media;
    return out;
  }

  /** The character's opening message: Yodayo keeps it with the character, not in the history. */
  function greetingOf(chat) {
    const character = chat.characters?.[0];
    if (!character) return null;
    const options = [character.char_greeting, ...(character.greetings || []).map((g) => g.greeting)].filter(Boolean);
    const selected = (character.greetings || []).find((g) => g.selected)?.greeting || character.char_greeting || options[0];
    if (!selected) return null;
    const out = { author: character.name || null, text: selected };
    if (options.length > 1) out.alternatives = options.filter((o) => o !== selected);
    return out;
  }

  async function collect(onProgress) {
    const chatId = YX.state.chatId;
    if (!chatId) throw new Error(t('err.noChat'));
    const branch = new URLSearchParams(location.search).get('branch');
    const base = apiBase();
    const chat = await getJson(`${base}/v1/chats/${chatId}`);
    const me = await getJson(`${base}/v1/users/me`).catch(() => null);
    const userName = chat.user_persona?.name || me?.profile?.name || 'user';
    const messages = await allMessages(base, chatId, branch, onProgress);
    return {
      exportedBy: `Yodayo Extra Settings ${YX.version}`,
      exportedAt: new Date().toISOString(),
      chat: {
        id: chatId,
        branch: branch || null,
        url: location.href,
        name: chat.name || null,
        createdAt: chat.created_at || null,
        updatedAt: chat.updated_at || null,
        characters: (chat.characters || []).map((c) => ({ id: c.uuid, name: c.name })),
      },
      greeting: greetingOf(chat),
      messages: messages.map((m) => shapeMessage(m, chat, userName)),
    };
  }

  function download(fileName, data) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = YX.el('a', { href: url, download: fileName, style: { display: 'none' } });
    document.documentElement.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  /** Builds the history and saves it as a .json file. Returns { fileName, count }. */
  async function exportChat(onProgress) {
    const data = await collect(onProgress);
    const name = (data.chat.characters[0]?.name || 'chat').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'chat';
    const fileName = `${name}_${data.chat.id.slice(0, 8)}_${data.exportedAt.slice(0, 10)}.json`;
    download(fileName, data);
    return { fileName, count: data.messages.length + (data.greeting ? 1 : 0) };
  }

  YX.exporter = { collect, exportChat, apiBase };
})();
