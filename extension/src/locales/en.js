/* English — also the fallback for any key missing from another language. */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX || !YX.i18n) return;

  YX.i18n.register('en', 'English', {
    // --- general
    'fab.title': 'Yodayo Extra Settings: background, chat image and translation',
    'panel.sub': 'Chat {id}… · changes only affect this chat',
    'common.close': 'Close',
    'common.reset': 'Reset settings',
    'lang.label': 'Language',
    'lang.auto': 'Automatic',

    // --- tabs
    'tab.background': 'Background',
    'tab.chatImage': 'Chat image',
    'tab.translate': 'Translate',

    // --- background tab
    'bg.customize': "Customize this chat's background",
    'bg.empty': 'This chat has no background: upload or paste an image',
    'fit.cover': 'Cover',
    'fit.contain': 'Full',
    'fit.fill': 'Stretch',
    'slider.zoom': 'Zoom',
    'slider.x': 'Position X',
    'slider.y': 'Position Y',

    // --- chat image tab
    'img.customize': "Customize this chat's image",
    'img.hide': 'Hide the chat image',
    'img.flip': 'Flip horizontally',
    'img.empty': 'This chat has no image: upload or paste yours (PNG/WebP with a transparent background works best)',

    // --- image slot (shared by both tabs)
    'slot.upload': 'Upload image',
    'slot.paste': 'Paste',
    'slot.remove': 'Remove mine',
    'slot.mine': 'Your image',
    'slot.original': 'Site default',
    'slot.hint': 'Click here and paste an image (Ctrl+V), or drag one onto it',

    // --- toasts
    'toast.imageSaved': 'Image saved for this chat',
    'toast.imageError': "Couldn't read or save that image",
    'toast.imageRestored': 'Back to the original site image',
    'toast.noClipImage': 'There is no image on the clipboard',
    'toast.clipDenied': "Couldn't read the clipboard: click the box and press Ctrl+V",
    'toast.undone': 'Message restored',
    'toast.promptRestored': 'Default prompt restored',
    'toast.noMessage': 'No message found to translate',

    // --- translate tab
    'tr.note': 'Use the 🌐 button next to the ⋯ menu of each message. {placeholder} is replaced by the message text. Note: Yodayo will not save messages longer than {max} characters.',
    'tr.restorePrompt': 'Restore the default prompt',
    'tr.autoSave': 'Save automatically (press the ✓ for me)',
    'tr.noEmDash': 'Remove the — symbol from the translation',
    'tr.straightQuotes': 'Turn “curly quotes” into "straight" ones',
    'tr.wrapNarration': 'Wrap lines that have no * or " in *…*',
    'tr.unfence': 'Remove ``` when you paste a code block',
    'tr.translateLast': 'Translate the last message',
    'tr.undoLast': '↩ Undo last translation',

    // --- translation window
    'btn.translate': 'Translate this message (Yodayo Extra Settings)',
    'pop.title': 'Translate message',
    'pop.titleBy': 'Translate message from {author}',
    'pop.copy': '1 · Copy prompt + message',
    'pop.placeholder': "2 · Paste your AI's translation here (Ctrl+V)…",
    'pop.counter': '{n} / {max} characters (Yodayo limit per message)',
    'pop.shorten': 'Copy prompt to shorten',
    'pop.shortenTip': "Yodayo doesn't accept more than {max} characters per message: copy a prompt so your AI shortens the translation",
    'pop.apply': '3 · Apply and save',
    'pop.applyNoSave': '3 · Put in editor',
    'pop.undo': '↩ Undo',
    'pop.hint': 'Press 1, translate it in your AI and paste the result back here.',
    'pop.msgNotFound': "I can't find that message on screen. Scroll to it and open it again.",
    'pop.cantRead': "Couldn't read the message text.",
    'pop.copied': 'Copied ({n} characters). Paste it in your AI and come back with the translation.',
    'pop.copyFail': "The browser didn't let me copy to the clipboard.",
    'pop.copiedShorten': 'Copied. Paste it in your AI, bring back the shortened text and paste it here again.',
    'pop.empty': 'There is no translation to apply: the box is empty.',
    'pop.opening': 'Opening the message editor…',
    'pop.saved': '✔ Translation saved to the message.',
    'pop.inEditor': "Text placed in the editor. Press the message's ✓ to save it.",
    'pop.unverified': "The ✓ was pressed, but I don't see the new text in the message yet. Check it.",
    'pop.restoring': 'Restoring the original text…',
    'pop.restored': '↩ Message restored.',

    // --- errors thrown while automating Yodayo's editor
    'err.noDots': "Couldn't find that message's ⋯ button.",
    'err.noMenu': "The ⋯ menu didn't open.",
    'err.noEdit': 'Yodayo offers no Edit option for this message (its menu only has: {names}). In some chats Yodayo locks the character\'s first message, so it can\'t be translated there.',
    'err.noTextarea': 'Edit was pressed but the editor did not appear.',
    'err.noCheck': "Couldn't find the ✓ button to save. The text is in the editor: save it by hand.",
    'err.tooLong': 'The translation has {n} characters and Yodayo only accepts up to {max} per message. Shorten it (use the button below to ask your AI to summarize it).',
    'err.rejected': 'Yodayo rejected the change ("Couldn\'t edit this message"). The message was left as it was; your text is still here. Length sent: {n}/{max}.',
    'err.saveFailed': "Yodayo didn't close the editor after the ✓. The text is still in the message editor: check it.",
    'err.noUndo': 'Nothing to undo in this chat.',
    'err.noCard': "That message isn't on screen: scroll to it and try again.",

    // --- prompts sent to the user's own AI (editable in the Translate tab)
    'prompt.default':
      'Translate the following chat into English. Keep the * and " symbols where they belong and add them if they are missing: '
      + 'wrap every spoken line in " (open and close it), for example: [ Lily: "Hello!" ]. '
      + 'Use * for everything that is not dialogue (actions, thoughts, narration). '
      + 'Always use a line break to separate dialogue from everything else. Do not use the — symbol.\n[CHAT TO TRANSLATE]',
    'prompt.shorten':
      'Shorten the following text to at most {max} characters. Keep its meaning, its line breaks and its format '
      + '(use " for dialogue and * for everything else) and do not use the — symbol. Return only the text, with no explanations:\n{text}',
  });
})();
