# Roadmap

Ideas, not promises. Open an [issue](https://github.com/EderyRAV/Yodayo-extra-settings/issues) if one of these matters to you.

## Done
- ✅ Per-chat background and chat image with your own pictures and fit controls (1.0)
- ✅ Guided translation with undo and the 4096-character limit handled (1.0)
- ✅ English and Spanish interface, switchable live (1.1)
- ✅ Packages for Chromium browsers and Firefox on Windows, macOS and Linux (1.1)
- ✅ moescape.ai support, including its Spanish `/es/` site (1.2)
- ✅ Locked messages flagged, instant replies, chat history to JSON and one-click use of generated pictures (1.3)

## Next
- **Choose the target language** of the translation prompt (today the default prompt translates into the interface
  language; the prompt itself can already be edited freely).
- **More interface languages** (Portuguese, French, German…). It is one file per language in
  `extension/src/locales/`; see the README for how to contribute one.
- **Chrome Web Store / Edge Add-ons / Firefox Add-ons (AMO)** listings, so installing is one click and updates are automatic.
- **Signed Firefox build** so it survives restarts without developer tricks.

## Maybe
- **Translate through an API** (your own key) to skip the copy/paste step with your AI.
- **Translate several messages at once** ("translate the whole chat") and split the result between the messages.
- **Automatic split / shorten** when a translation goes over 4096 characters.
- **Image library** reusable between chats, and settings per *character* in addition to per chat.
- **Export / import** settings and images (backup).
- Option to **hide or move the floating button**.
- If the first message has no *Edit*: look for another way (to investigate when the case shows up).
- Translation history with a "restore original" that survives a page reload.
