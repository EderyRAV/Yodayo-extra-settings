# Changelog

Each version has an English (`EN`) and a Spanish (`ES`) block; the release notes are built from them.

## [1.3.0] - 2026-12-12

### EN
- **Locked messages are flagged up front.** When the site doesn't offer *Edit* on a message (the greeting in some chats, `/image` commands…), its 🌐 button turns into an amber globe with a padlock and the window says so before you start, instead of failing at the last step. You can still copy the message to read its translation.
- **Fixed: translating older messages.** If the list had removed the message from the page while you were in your AI, the extension now scrolls back to it instead of answering that it can't find it. Undo does the same.
- **Instant replies**: the text appears as it arrives, without the typing animation, and keeps loading while you are in another tab. On by default, switch it off in the new *Extras* tab.
- **Download the chat history** as a JSON file, from the first message to the last (*Extras* tab).
- **Use generated pictures directly**: *Use as background* and *Use as chat image* buttons on every picture generated in the chat.

### ES
- **Los mensajes bloqueados se avisan desde el principio.** Cuando el sitio no ofrece *Editar* en un mensaje (el saludo en algunos chats, los comandos `/image`…), su botón 🌐 pasa a ser un globo ámbar con candado y la ventana lo dice antes de empezar, en vez de fallar en el último paso. Puedes copiar el mensaje igualmente para leer su traducción.
- **Corregido: traducir mensajes anteriores.** Si la lista había quitado el mensaje de la página mientras estabas en tu IA, la extensión ahora se desplaza hasta él en lugar de responder que no lo encuentra. Deshacer hace lo mismo.
- **Respuestas al instante**: el texto aparece según llega, sin la animación de escritura, y sigue cargando aunque estés en otra pestaña. Viene activado y se apaga en la pestaña nueva *Extras*.
- **Descarga el historial del chat** en un archivo JSON, del primer mensaje al último (pestaña *Extras*).
- **Usa las imágenes generadas directamente**: botones *Usar de fondo* y *Usar de imagen del chat* en cada imagen generada en el chat.

## [1.2.0] - 2026-11-30

### EN
- **Works on moescape.ai too** (including the Spanish `/es/` version of the site): background, chat image and translation, with the same per-chat settings as on yodayo.com.
- README: before/after screenshots of a cropped background fixed with Zoom 50 % and Position X 0 %.
- Detects the site's "couldn't edit" error in any language (it used to recognise only the English text), so a rejected save is reported right away instead of after a timeout.

### ES
- **Funciona también en moescape.ai** (incluida la versión en español `/es/` del sitio): fondo, imagen del chat y traducción, con los mismos ajustes por chat que en yodayo.com.
- README: capturas antes/después de un fondo cortado arreglado con Zoom 50 % y Posición X 0 %.
- Detecta el error «no se pudo editar» del sitio en cualquier idioma (antes solo reconocía el texto en inglés), así que un guardado rechazado se avisa al instante y no tras una espera.

## [1.1.0] - 2026-11-30

### EN
- **Multilanguage**: the whole interface is available in English and Spanish. It follows the browser language by default and can be switched from the panel header. New languages are one file each (`extension/src/locales/`).
- The default translation prompt now depends on the language (it stays fully editable; your own prompt is never overwritten).
- Floating button now uses an icon instead of text; removed the explanatory note under the background sliders.
- More robust detection of the ⋯ menu (also by icon, not only by the word "Edit").
- Clearer warning when Yodayo gives no *Edit* option on a character's first message (it happens in some chats).
- Simpler translate window: a single **3 · Apply and save** button (paste the translation, then apply; Ctrl+Enter also works).
- Cross-browser packaging: Chromium zip (Chrome, Brave, Edge, Opera, Vivaldi, Arc) and an experimental Firefox zip, built by `tools/build.py` and published by a GitHub Actions workflow.
- The extension is now called **Yodayo Extra Settings**.

### ES
- **Multilenguaje**: toda la interfaz está en inglés y español. Sigue el idioma del navegador por defecto y se cambia desde la cabecera del panel. Añadir un idioma nuevo es un archivo (`extension/src/locales/`).
- El prompt de traducción por defecto depende del idioma (sigue siendo totalmente editable; tu propio prompt nunca se sobrescribe).
- El botón flotante usa un icono en vez de texto; se quitó la nota explicativa bajo los controles del fondo.
- Detección más robusta del menú ⋯ (también por el icono, no solo por la palabra "Edit").
- Aviso más claro cuando Yodayo no ofrece *Edit* en el primer mensaje del personaje (pasa en algunos chats).
- Ventana de traducir más simple: un solo botón **3 · Aplicar y guardar** (pega la traducción y aplica; Ctrl+Enter también funciona).
- Empaquetado para varios navegadores: zip para Chromium (Chrome, Brave, Edge, Opera, Vivaldi, Arc) y un zip experimental para Firefox, generados con `tools/build.py` y publicados por un workflow de GitHub Actions.
- La extensión ahora se llama **Yodayo Extra Settings**.

## [1.0.0] - 2026-11-30

### EN
- Assisted translation per message (🌐): copy prompt + message, paste and apply (⋯ → Edit → ✓), translation cleanup, save verification and undo.
- Fix for long texts in the editor (the ✕ / ✓ buttons no longer end up off-screen) and a warning for Yodayo's 4096-character limit, with a counter and a "shorten" prompt.
- Per-chat background: own image, Cover / Full / Stretch fit, zoom and position.
- Per-chat chat image: own image (also in chats that come without one), zoom, position, flip and hide.
- `yodayo.com` only; everything is stored locally in `chrome.storage.local`.

### ES
- Traducción asistida por mensaje (🌐): copiar prompt + mensaje, pegar y aplicar (⋯ → Edit → ✓), limpieza de la traducción, verificación del guardado y deshacer.
- Arreglo de textos largos en el editor (los botones ✕ / ✓ ya no quedan fuera de pantalla) y aviso del límite de 4096 caracteres de Yodayo, con contador y prompt para acortar.
- Fondo por chat: imagen propia, ajuste Cubrir / Completa / Estirar, zoom y posición.
- Imagen del chat por chat: imagen propia (también donde el chat no trae ninguna), zoom, posición, voltear y ocultar.
- Solo `yodayo.com`; todo se guarda localmente en `chrome.storage.local`.
