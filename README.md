# Yodayo Extra Settings

[![Latest release](https://img.shields.io/github/v/release/EderyRAV/Yodayo-extra-settings?label=release)](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest)
[![CI](https://github.com/EderyRAV/Yodayo-extra-settings/actions/workflows/ci.yml/badge.svg)](https://github.com/EderyRAV/Yodayo-extra-settings/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> 🇪🇸 ¿Prefieres español? Lee el [README en español](README.es.md).

A small browser extension that adds a few quality-of-life tools to the **Tavern chats on [yodayo.com](https://yodayo.com) and [moescape.ai](https://moescape.ai)** (the same platform, including the `/es/` Spanish version of Moescape):

- 🌐 **Easy translation** of a character's messages: copy a ready-made prompt, paste your AI's translation back, and the extension edits and saves the message for you.
- 🖼️ **Your own background** for each chat, with *cover / full / stretch* fitting, zoom and position, so the background is never cropped the wrong way again.
- 🧑‍🎤 **Your own chat image** (the character picture) for each chat, with zoom, position and flip, or hide it entirely.
- ⚡ **Instant replies** that keep loading while you are in another tab.
- 💾 **Download the chat history** as a JSON file.

Everything is stored **locally in your browser**. The extension only runs on yodayo.com and moescape.ai, has no server and no analytics, and sends nothing anywhere else.

> **Unofficial project.** It is not made, endorsed or supported by Yodayo / Moescape. Yodayo can change its website at any
> time and that may break the extension until it is updated — please [open an issue](https://github.com/EderyRAV/Yodayo-extra-settings/issues) if it does.

| Background and chat image, per chat | Guided translation |
|---|---|
| ![Settings panel with a custom background](docs/images/panel-background.png) | ![Translate window with a pasted translation](docs/images/translate-popover.png) |

<sub>Real screenshots of the extension running on yodayo.com. Left: a custom background (a generated picture) behind the character. Right: a message translated into Spanish and saved with one click. The character art belongs to its creator and Yodayo.</sub>

## Install

Download the file for your browser from the **[latest release](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest)**.
It is the same file on **Windows, macOS and Linux**.

| Browser | File | Status |
|---|---|---|
| Chrome, Brave, Edge, Opera, Vivaldi, Arc… (any Chromium browser) | `yodayo-extra-settings-<version>-chromium.zip` | ✅ Supported |
| Firefox 140+ | `yodayo-extra-settings-<version>-firefox.zip` | 🧪 Experimental (see below) |
| Safari | — | ❌ Not supported |

**Chromium browsers, in short:** extract the zip → open the extensions page (`chrome://extensions`, `brave://extensions`,
`edge://extensions`…) → turn on **Developer mode** → **Load unpacked** → pick the extracted `yodayo-extra-settings` folder →
reload Yodayo / Moescape.

Step-by-step guides with the extensions address of each browser and OS-specific notes:
**[English](docs/INSTALL.en.md)** · **[Español](docs/INSTALL.es.md)** (the same guides are also inside every zip and in the release notes).

*Firefox note:* Firefox only keeps unsigned extensions until you close it (or needs a Developer Edition/Nightly build with
signature checks disabled). A signed build is on the [roadmap](ROADMAP.md). Safari only accepts extensions converted with Xcode,
which this project does not do.

## How to use it

Open any chat on Yodayo or Moescape. A small **sliders button** appears on the left edge of the page; click it to open the panel.
Everything you change applies **only to that chat**.

### Background
Tick *Customize this chat's background*, then **upload** an image (or copy one and press **Paste**).
Choose how it fits: **Cover** (fills the screen, may crop), **Full** (always fully visible) or **Stretch**, and adjust
zoom and position. *Remove mine* gives you back the site's original.

You don't need your own picture to fix a cropped background: turn the option on and play with *Zoom* and *Position*
on the site's original image. Same chat, same picture:

| The site's background as it comes | Zoom 50 %, Position X 0 % |
|---|---|
| ![A chat whose background shows only a part of the picture](docs/images/background-before.png) | ![The same chat with the whole picture visible](docs/images/background-after.png) |

### Chat image
Same idea for the character picture that some chats show next to the conversation: replace it with your own, move it,
zoom it, flip it, or hide it. Transparent PNG/WebP files look best.

### Translate
1. Press the **🌐 button** that appears next to the ⋯ menu of a message (or *Translate the last message* in the panel's
   *Translate* tab). A small window opens.
2. Press **1 · Copy prompt + message** and paste it into your favourite AI (ChatGPT, Claude, Gemini…).
3. Paste the AI's answer into the window (Ctrl+V) and press **3 · Apply and save**.

The extension opens the message's ⋯ → **Edit**, puts the translation in, and presses the ✓ for you. You can turn the
automatic ✓ off, and **↩ Undo** restores the previous text.

If the site doesn't let you edit a message (the greeting in some chats, `/image` commands…), its button shows up as an
**amber globe with a padlock** and the window warns you before you start: you can copy it, but not save the translation.

The prompt is fully editable in the panel. The default one asks the AI to keep `"…"` for dialogue and `*…*` for
narration, which is how Yodayo formats messages. A few clean-ups are applied to the answer (all optional): no `—`, straight quotes,
lines without `*` or `"` wrapped in `*…*`, and a stray code fence removed.

### Generated pictures
Every picture generated in the chat gets two buttons, **Use as background** and **Use as chat image**, so you don't
have to download it and upload it again.

### Extras
- **Instant replies** (on by default): the text appears as it arrives, without the typing animation, and the reply keeps
  loading when you switch to another tab.
- **Download chat history (JSON)**: every message from the first one, with author and date, plus the greeting. The file
  is created on your computer. Picture links expire after about an hour, and the site doesn't keep the replies you
  discarded when regenerating.

## Languages

The interface is available in **English** and **Español**. It follows your browser's language by default; change it any
time from the dropdown in the panel header. The default translation prompt translates *into the interface language*.

**Adding a language** takes one file:

1. Copy `extension/src/locales/en.js` to `extension/src/locales/<code>.js` (for example `pt.js`), change the
   `register('<code>', '<Native name>', …)` line and translate the values (keep the `{placeholders}` as they are,
   and translate `prompt.default` so it asks for a translation *into* that language).
2. Add the file to `content_scripts → js` in `extension/manifest.json`, right after `es.js`.
3. Optional: add `extension/_locales/<code>/messages.json` (name and description shown in the browser's extension list).
4. Run `python tools/build.py --check`: it fails if a key is missing or a placeholder does not match.

Pull requests with new languages are very welcome.

## Privacy and permissions

| Permission | Why |
|---|---|
| `https://yodayo.com/*`, `https://www.yodayo.com/*`, `https://moescape.ai/*`, `https://www.moescape.ai/*` | The only sites the extension runs on. |
| `storage`, `unlimitedStorage` | Saves your per-chat settings and your images (as data) in your browser. |
| `clipboardWrite` | The "Copy prompt + message" button. |
| `clipboardRead` | The "Paste" button that takes an image from your clipboard for the background / chat image. |

No data is sent to third parties. There are no remote scripts, no analytics and no accounts. The only requests the
extension makes go to the site you are on, when you ask for it: reading your chat (with your own session) to build the
history file, and downloading a generated picture when you press *Use as…*.

Instant replies need one small script running inside the page itself ([`page.js`](extension/src/page.js)): it skips the
delay of the typing animation and reads whether each message can be edited.

## Known limitations

- **4096 characters per message.** Yodayo refuses to save an edited message longer than that. The extension checks the length
  first and, if the translation is too long, offers a prompt to ask your AI to shorten it.
- **Some messages are locked.** In some chats Yodayo does not offer *Edit* on the character's greeting, and it never does
  on `/image` commands. The extension flags them with a padlock; a translation can't be saved there.
- **A reply that finishes while the tab is hidden** is drawn the moment you come back.
- **Yodayo updates.** The extension reads the page's structure (see [`docs/yodayo-dom.md`](docs/yodayo-dom.md)); a redesign can break it.
- Your images are stored in the browser, so they are not shared between browsers or computers, and clearing the
  extension's data removes them. Settings are saved per chat, so a chat you customize on yodayo.com is also customized on moescape.ai.

## Development

No dependencies: plain JavaScript content scripts and a small Python build script (Python 3.8+, Node.js optional for a syntax check).

```text
extension/        the extension (manifest, icons, _locales/, src/)
  src/core.js       shared state, storage, helpers
  src/i18n.js       translations engine         src/locales/    one file per language
  src/visuals.js    background + chat image     src/translate.js  message editing
  src/ui.js         panel and window (Shadow DOM)               src/main.js      startup, route tracking
  src/export.js     chat history to JSON                        src/page.js      runs in the page: instant replies
tools/build.py    checks + packages for each browser
docs/             install guides, notes on Yodayo's page structure
tests/fixture/    a mock chat page to try the extension without an account
```

```bash
python tools/build.py --check   # manifest, locale parity, JS syntax, changelog
python tools/build.py           # also builds dist/ (chromium zip, firefox zip, checksums, release notes)

# try it without an account: serve the repo and open the mock chat
python -m http.server 8777
# → http://127.0.0.1:8777/tests/fixture/mock-chat.html
```

To work on the real extension, load the `extension/` folder with *Load unpacked* and reload it after every change.

**Releasing:** bump the version in `extension/manifest.json` and `extension/src/core.js`, add a `## [x.y.z] - date` entry (with `### EN` and `### ES`)
to [`CHANGELOG.md`](CHANGELOG.md), commit, then push a tag `vX.Y.Z`. The *Release* GitHub workflow checks everything, builds the zips
and publishes the release with bilingual notes.

## License

[MIT](LICENSE) © EderyRAV
