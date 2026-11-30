/* Yodayo Extra Settings — internationalization.
 *
 * Every user-visible string lives in src/locales/<code>.js and is read with YX.t('key', {param: value}).
 * To add a language: copy src/locales/en.js to src/locales/<code>.js, translate the values, and list the
 * new file in extension/manifest.json (content_scripts → js, right after the other locale files).
 * Missing keys fall back to English. Optionally add a _locales/<code>/messages.json for the store listing.
 */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX) return;

  const dicts = {}; // code -> { key: string }
  const names = {}; // code -> native language name (shown in the selector)
  const FALLBACK = 'en';

  /** Called by each src/locales/*.js file. */
  const register = (code, nativeName, dict) => {
    dicts[code] = dict;
    names[code] = nativeName;
  };

  const browserLang = () => {
    let l = '';
    try { l = chrome.i18n.getUILanguage(); } catch (e) { /* not an extension context */ }
    return (l || navigator.language || FALLBACK).toLowerCase();
  };

  /** 'auto' follows the browser UI language; otherwise the code chosen in the panel. */
  const current = () => {
    const pref = YX.state?.global?.lang || 'auto';
    if (pref !== 'auto' && dicts[pref]) return pref;
    const base = browserLang().split('-')[0];
    return dicts[base] ? base : FALLBACK;
  };

  const t = (key, params) => {
    const raw = dicts[current()]?.[key] ?? dicts[FALLBACK]?.[key] ?? key;
    if (!params) return raw;
    return raw.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m));
  };

  YX.i18n = { register, current, languages: () => Object.keys(dicts).map((code) => [code, names[code]]) };
  YX.t = t;

  /** Persist the language choice and tell the UI to redraw. */
  YX.setLang = async (lang) => {
    YX.state.global.lang = lang;
    await YX.cfg.saveGlobal(YX.state.global);
    YX.emit('lang-changed');
  };

  /** The prompt in use: the user's own text, or the built-in one for the current language. */
  YX.getPrompt = () => YX.state.global.prompt || t('prompt.default');
  /** True when `text` is the built-in prompt of any language. */
  YX.i18n.isDefaultPrompt = (text) => Object.values(dicts).some((d) => d['prompt.default'] === text);
  /** Every language's placeholder is accepted, whatever language the prompt was written in. */
  YX.PLACEHOLDERS = ['[CHAT A TRADUCIR]', '[CHAT TO TRANSLATE]'];
})();
