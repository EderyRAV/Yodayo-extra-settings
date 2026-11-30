# Install Yodayo Extra Settings

> 🇪🇸 ¿Prefieres español? Mira [`INSTALL.es.md`](INSTALL.es.md).

| Browser | OS | File to download |
|---|---|---|
| Chrome, Brave, Edge, Opera, Vivaldi, Arc and other Chromium browsers | Windows, macOS, Linux | `yodayo-extra-settings-<version>-chromium.zip` |
| Firefox 140+ (advanced, see below) | Windows, macOS, Linux | `yodayo-extra-settings-<version>-firefox.zip` |
| Safari | — | Not supported (Apple only allows extensions converted with Xcode) |

**The operating system does not matter**: it is the same file on Windows, macOS and Linux.
Get the files from the [Releases page](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest).

---

## Chrome · Brave · Edge · Opera · Vivaldi · Arc

1. **Download** the `…-chromium.zip` and **extract** it to a folder you will not delete or move
   (for example `Documents` or `~/Apps`).
   - Windows: right-click the zip → *Extract All…*
   - macOS: double-click the zip
   - Linux: `unzip yodayo-extra-settings-*-chromium.zip -d ~/Apps`

   You will get a folder called `yodayo-extra-settings` with a `manifest.json` inside.
2. **Open the extensions page** (type it in the address bar):

   | Browser | Address |
   |---|---|
   | Chrome | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

3. Turn on **Developer mode** (toggle at the top right; in Edge it is in the left sidebar).
4. Click **Load unpacked** and select the `yodayo-extra-settings` folder (the one that contains `manifest.json`).
5. Open a Yodayo or Moescape chat (`https://yodayo.com/tavern/chat/…` or `https://moescape.ai/tavern/chat/…`) and **reload the page** (F5 / Cmd+R).

You should now see a small **sliders button** on the left edge of the screen and a **🌐 button** next to the ⋯ menu of
every message. The language follows your browser; you can change it from the dropdown in the panel header.

### Updating
Download the new zip, extract it over the old folder (replace the files), then press the reload ⟳ button of the
extension on the extensions page and refresh Yodayo. Your settings and images are kept.

### Good to know
- Chrome/Edge may show a "Disable developer mode extensions" notice when the browser starts: just dismiss it.
- **Do not delete or move the folder** while the extension is installed — the browser reads the files from there.
- Linux with a Snap/Flatpak browser: keep the folder inside your home directory, because the sandbox cannot read other places.
- Everything is stored locally in your browser. The extension makes no network requests and only runs on `yodayo.com` and `moescape.ai`.

---

## Firefox 140+ (advanced)

Firefox does not keep unsigned extensions after a restart.

- **Try it now (temporary):** open `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on…* → pick the
  `…-firefox.zip` (or the `manifest.json` inside it). It disappears when you close Firefox.
- **Permanent:** the file must be signed by Mozilla (an *unlisted* add-on submitted at
  [addons.mozilla.org](https://addons.mozilla.org/developers/)), or you can use Firefox Developer Edition / Nightly,
  set `xpinstall.signatures.required` to `false` in `about:config`, and install the zip via
  *Add-ons → ⚙ → Install Add-on From File…*.

The Firefox build is **experimental**: it is the same code, but it has been tested less than the Chromium one.

---

## Something does not work?
Open an [issue](https://github.com/EderyRAV/Yodayo-extra-settings/issues) and tell us your browser, OS and what you saw.
Yodayo changes its site from time to time, and the extension may need an update.
