# Instalar Yodayo Extra Settings

> 🇬🇧 Prefer English? See [`INSTALL.en.md`](INSTALL.en.md).

| Navegador | Sistema | Archivo que descargar |
|---|---|---|
| Chrome, Brave, Edge, Opera, Vivaldi, Arc y otros navegadores Chromium | Windows, macOS, Linux | `yodayo-extra-settings-<versión>-chromium.zip` |
| Firefox 140+ (avanzado, ver abajo) | Windows, macOS, Linux | `yodayo-extra-settings-<versión>-firefox.zip` |
| Safari | — | No compatible (Apple solo permite extensiones convertidas con Xcode) |

**El sistema operativo no importa**: es el mismo archivo en Windows, macOS y Linux.
Descarga los archivos desde la [página de Releases](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest).

---

## Chrome · Brave · Edge · Opera · Vivaldi · Arc

1. **Descarga** el `…-chromium.zip` y **extráelo** en una carpeta que no vayas a borrar ni mover
   (por ejemplo `Documentos` o `~/Apps`).
   - Windows: clic derecho en el zip → *Extraer todo…*
   - macOS: doble clic en el zip
   - Linux: `unzip yodayo-extra-settings-*-chromium.zip -d ~/Apps`

   Obtendrás una carpeta llamada `yodayo-extra-settings` con un `manifest.json` dentro.
2. **Abre la página de extensiones** (escríbela en la barra de direcciones):

   | Navegador | Dirección |
   |---|---|
   | Chrome | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

3. Activa el **Modo de desarrollador** (interruptor arriba a la derecha; en Edge está en la barra lateral izquierda).
4. Pulsa **Cargar descomprimida** y elige la carpeta `yodayo-extra-settings` (la que contiene `manifest.json`).
5. Abre un chat de Yodayo o de Moescape (`https://yodayo.com/tavern/chat/…` o `https://moescape.ai/es/tavern/chat/…`) y **recarga la página** (F5 / Cmd+R).

Verás un pequeño **botón de deslizadores** en el borde izquierdo de la pantalla y un **botón 🌐** junto al menú ⋯ de
cada mensaje. El idioma sigue al de tu navegador; puedes cambiarlo en el desplegable de la cabecera del panel.

### Actualizar
Descarga el zip nuevo, extráelo sobre la carpeta anterior (reemplazando los archivos), pulsa el botón de recargar ⟳
de la extensión en la página de extensiones y refresca Yodayo. Tus ajustes e imágenes se conservan.

### Conviene saber
- Chrome/Edge pueden mostrar un aviso de "Desactivar extensiones en modo desarrollador" al abrir el navegador: ciérralo.
- **No borres ni muevas la carpeta** mientras la extensión esté instalada: el navegador lee los archivos desde ahí.
- Linux con navegador Snap/Flatpak: deja la carpeta dentro de tu carpeta personal, porque el sandbox no puede leer otros sitios.
- Todo se guarda en local, en tu navegador. La extensión no hace peticiones de red y solo funciona en `yodayo.com` y `moescape.ai`.

---

## Firefox 140+ (avanzado)

Firefox no conserva las extensiones sin firmar después de reiniciar.

- **Probarla ya (temporal):** abre `about:debugging#/runtime/this-firefox` → *Cargar complemento temporal…* → elige el
  `…-firefox.zip` (o el `manifest.json` de dentro). Desaparece al cerrar Firefox.
- **Permanente:** el archivo debe estar firmado por Mozilla (un complemento *no listado* enviado en
  [addons.mozilla.org](https://addons.mozilla.org/developers/)), o puedes usar Firefox Developer Edition / Nightly,
  poner `xpinstall.signatures.required` en `false` en `about:config` e instalar el zip con
  *Complementos → ⚙ → Instalar complemento desde archivo…*.

La versión de Firefox es **experimental**: es el mismo código, pero está menos probada que la de Chromium.

---

## ¿Algo no funciona?
Abre un [issue](https://github.com/EderyRAV/Yodayo-extra-settings/issues) con tu navegador, tu sistema y lo que viste.
Yodayo cambia su web de vez en cuando y la extensión puede necesitar una actualización.
