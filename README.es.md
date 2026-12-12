# Yodayo Extra Settings

[![Última versión](https://img.shields.io/github/v/release/EderyRAV/Yodayo-extra-settings?label=versión)](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest)
[![CI](https://github.com/EderyRAV/Yodayo-extra-settings/actions/workflows/ci.yml/badge.svg)](https://github.com/EderyRAV/Yodayo-extra-settings/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)

> 🇬🇧 Read this in English: [README.md](README.md).

Una pequeña extensión para el navegador que añade herramientas útiles a los **chats de Tavern en [yodayo.com](https://yodayo.com) y [moescape.ai](https://moescape.ai)** (la misma plataforma, incluida la versión en español `/es/` de Moescape):

- 🌐 **Traducción fácil** de los mensajes de un personaje: copias un prompt ya preparado, pegas la traducción de tu IA y la extensión edita y guarda el mensaje por ti.
- 🖼️ **Tu propio fondo** para cada chat, con ajuste *cubrir / completa / estirar*, zoom y posición, para que el fondo nunca vuelva a verse cortado.
- 🧑‍🎤 **Tu propia imagen del chat** (la del personaje) en cada chat, con zoom, posición y volteo, o puedes ocultarla.
- ⚡ **Respuestas al instante** que siguen cargando aunque estés en otra pestaña.
- 💾 **Descarga del historial del chat** en un archivo JSON.

Todo se guarda **localmente en tu navegador**. La extensión solo funciona en yodayo.com y moescape.ai, no tiene servidor ni analíticas y no envía nada a ningún otro sitio.

> **Proyecto no oficial.** No está hecho, respaldado ni soportado por Yodayo / Moescape. Yodayo puede cambiar su web en cualquier
> momento y eso puede romper la extensión hasta que se actualice: si pasa, [abre un issue](https://github.com/EderyRAV/Yodayo-extra-settings/issues).

| Fondo e imagen del chat, por chat | Traducción guiada |
|---|---|
| ![Panel de ajustes con un fondo personalizado](docs/images/panel-background.png) | ![Ventana de traducir con una traducción pegada](docs/images/translate-popover.png) |

<sub>Capturas reales de la extensión funcionando en yodayo.com. Izquierda: un fondo personalizado (una imagen generada) detrás del personaje. Derecha: un mensaje traducido al español y guardado con un clic. El arte del personaje pertenece a su creador y a Yodayo. La interfaz se ve en inglés; también existe en español.</sub>

## Instalación

Descarga el archivo de tu navegador desde la **[última versión (Releases)](https://github.com/EderyRAV/Yodayo-extra-settings/releases/latest)**.
Es el mismo archivo en **Windows, macOS y Linux**.

| Navegador | Archivo | Estado |
|---|---|---|
| Chrome, Brave, Edge, Opera, Vivaldi, Arc… (cualquier navegador Chromium) | `yodayo-extra-settings-<versión>-chromium.zip` | ✅ Compatible |
| Firefox 140+ | `yodayo-extra-settings-<versión>-firefox.zip` | 🧪 Experimental (ver abajo) |
| Safari | — | ❌ No compatible |

**Navegadores Chromium, en corto:** extrae el zip → abre la página de extensiones (`chrome://extensions`, `brave://extensions`,
`edge://extensions`…) → activa el **Modo de desarrollador** → **Cargar descomprimida** → elige la carpeta `yodayo-extra-settings` extraída →
recarga Yodayo / Moescape.

Guías paso a paso con la dirección de extensiones de cada navegador y notas por sistema operativo:
**[English](docs/INSTALL.en.md)** · **[Español](docs/INSTALL.es.md)** (las mismas guías vienen dentro de cada zip y en las notas de la versión).

*Nota sobre Firefox:* Firefox solo conserva las extensiones sin firmar hasta que lo cierras (o necesita una edición Developer/Nightly
con la comprobación de firmas desactivada). Una versión firmada está en la [hoja de ruta](ROADMAP.md). Safari solo acepta extensiones
convertidas con Xcode, algo que este proyecto no hace.

## Cómo se usa

Abre cualquier chat de Yodayo o de Moescape. Aparece un pequeño **botón de controles** en el borde izquierdo de la página; púlsalo para abrir el panel.
Todo lo que cambies se aplica **solo a ese chat**.

### Fondo
Marca *Personalizar el fondo de este chat* y **sube** una imagen (o copia una y pulsa **Pegar**).
Elige cómo se ajusta: **Cubrir** (llena la pantalla, puede recortar), **Completa** (se ve siempre entera) o **Estirar**, y ajusta
el zoom y la posición. *Quitar la mía* te devuelve el original del sitio.

No necesitas una imagen propia para arreglar un fondo cortado: activa la opción y juega con *Zoom* y *Posición* sobre la
imagen original del sitio. Mismo chat, misma imagen:

| El fondo del sitio tal cual viene | Zoom 50 %, Posición X 0 % |
|---|---|
| ![Un chat cuyo fondo solo muestra una parte de la imagen](docs/images/background-before.png) | ![El mismo chat con la imagen completa a la vista](docs/images/background-after.png) |

### Imagen del chat
Lo mismo para la imagen del personaje que algunos chats muestran junto a la conversación: cámbiala por la tuya, muévela,
amplíala, voltéala u ocúltala. Los PNG/WebP con fondo transparente quedan mejor.

### Traducir
1. Pulsa el **botón 🌐** que aparece junto al menú ⋯ de un mensaje (o *Traducir el último mensaje* en la pestaña *Traducir*
   del panel). Se abre una ventana pequeña.
2. Pulsa **1 · Copiar prompt + mensaje** y pégalo en tu IA favorita (ChatGPT, Claude, Gemini…).
3. Pega la respuesta de la IA en la ventana (Ctrl+V) y pulsa **3 · Aplicar y guardar**.

La extensión abre el ⋯ → **Edit** del mensaje, escribe la traducción y pulsa el ✓ por ti. Puedes desactivar el ✓ automático,
y **↩ Deshacer** restaura el texto anterior.

Si el sitio no deja editar un mensaje (el saludo en algunos chats, los comandos `/image`…), su botón aparece como un
**globo ámbar con candado** y la ventana te avisa antes de empezar: puedes copiarlo, pero no guardar la traducción.

El prompt es totalmente editable en el panel. El de fábrica le pide a la IA que use `"…"` para los diálogos y `*…*` para la
narración, que es como Yodayo da formato a los mensajes. A la respuesta se le aplican algunas limpiezas (todas opcionales): sin `—`,
comillas rectas, líneas sin `*` ni `"` envueltas en `*…*` y se quita un bloque de código sobrante.

### Imágenes generadas
Cada imagen generada en el chat tiene dos botones, **Usar de fondo** y **Usar de imagen del chat**, así no hace falta
descargarla y volver a subirla.

### Extras
- **Respuestas al instante** (activado de fábrica): el texto aparece según llega, sin la animación de escritura, y la
  respuesta sigue cargando aunque cambies de pestaña.
- **Descargar el historial del chat (JSON)**: todos los mensajes desde el primero, con autor y fecha, más el saludo. El
  archivo se crea en tu equipo. Los enlaces de las imágenes caducan en cerca de una hora, y el sitio no conserva las
  respuestas que descartaste al regenerar.

## Idiomas

La interfaz está en **English** y **Español**. Por defecto sigue el idioma de tu navegador; puedes cambiarlo cuando quieras desde el
desplegable de la cabecera del panel. El prompt de traducción por defecto traduce *al idioma de la interfaz*.

**Añadir un idioma** requiere un solo archivo:

1. Copia `extension/src/locales/en.js` a `extension/src/locales/<código>.js` (por ejemplo `pt.js`), cambia la línea
   `register('<código>', '<Nombre nativo>', …)` y traduce los valores (deja los `{marcadores}` tal cual y traduce
   `prompt.default` para que pida una traducción *a* ese idioma).
2. Añade el archivo a `content_scripts → js` en `extension/manifest.json`, justo después de `es.js`.
3. Opcional: añade `extension/_locales/<código>/messages.json` (nombre y descripción que muestra la lista de extensiones del navegador).
4. Ejecuta `python tools/build.py --check`: falla si falta una clave o un marcador no coincide.

Los pull requests con idiomas nuevos son muy bienvenidos.

## Privacidad y permisos

| Permiso | Para qué |
|---|---|
| `https://yodayo.com/*`, `https://www.yodayo.com/*`, `https://moescape.ai/*`, `https://www.moescape.ai/*` | Los únicos sitios donde se ejecuta la extensión. |
| `storage`, `unlimitedStorage` | Guarda tus ajustes por chat y tus imágenes (como datos) en tu navegador. |
| `clipboardWrite` | El botón «Copiar prompt + mensaje». |
| `clipboardRead` | El botón «Pegar» que toma una imagen de tu portapapeles para el fondo / la imagen del chat. |

No se envía ningún dato a terceros. No hay scripts remotos, ni analíticas, ni cuentas. Las únicas peticiones que hace
la extensión van al propio sitio en el que estás y solo cuando tú lo pides: leer tu chat (con tu sesión) para armar el
archivo del historial y descargar una imagen generada al pulsar *Usar de…*.

Las respuestas al instante necesitan un pequeño script dentro de la propia página ([`page.js`](extension/src/page.js)):
salta la espera de la animación de escritura y lee si cada mensaje se puede editar.

## Limitaciones conocidas

- **4096 caracteres por mensaje.** Yodayo no guarda un mensaje editado más largo. La extensión comprueba la longitud antes y, si la
  traducción es demasiado larga, te ofrece un prompt para pedirle a tu IA que la acorte.
- **Algunos mensajes están bloqueados.** En algunos chats Yodayo no ofrece *Editar* en el saludo del personaje, y nunca en
  los comandos `/image`. La extensión los marca con un candado; ahí no se puede guardar una traducción.
- **Una respuesta que termina con la pestaña oculta** se dibuja en cuanto vuelves.
- **Actualizaciones de Yodayo.** La extensión lee la estructura de la página (ver [`docs/yodayo-dom.md`](docs/yodayo-dom.md), en inglés); un rediseño puede romperla.
- Tus imágenes se guardan en el navegador, así que no se comparten entre navegadores u ordenadores, y borrar los datos de la
  extensión las elimina. Los ajustes se guardan por chat, así que un chat que personalices en yodayo.com también queda personalizado en moescape.ai.

## Desarrollo

Sin dependencias: content scripts en JavaScript puro y un pequeño script de compilación en Python (Python 3.8+, Node.js opcional para revisar la sintaxis).

```text
extension/        la extensión (manifest, iconos, _locales/, src/)
  src/core.js       estado compartido, almacenamiento, utilidades
  src/i18n.js       motor de traducciones        src/locales/    un archivo por idioma
  src/visuals.js    fondo + imagen del chat      src/translate.js  edición de mensajes
  src/ui.js         panel y ventana (Shadow DOM)                  src/main.js      arranque y seguimiento de rutas
  src/export.js     historial del chat a JSON                     src/page.js      dentro de la página: respuestas al instante
tools/build.py    comprobaciones + paquetes para cada navegador
docs/             guías de instalación, notas sobre la estructura de Yodayo
tests/fixture/    una página de chat de prueba para probar la extensión sin cuenta
```

```bash
python tools/build.py --check   # manifest, paridad de idiomas, sintaxis JS, changelog
python tools/build.py           # además construye dist/ (zip chromium, zip firefox, checksums, notas de la versión)

# probar sin cuenta: sirve el repositorio y abre el chat de prueba
python -m http.server 8777
# → http://127.0.0.1:8777/tests/fixture/mock-chat.html
```

Para trabajar con la extensión real, carga la carpeta `extension/` con *Cargar descomprimida* y recárgala después de cada cambio.

**Publicar una versión:** sube la versión en `extension/manifest.json` y `extension/src/core.js`, añade una entrada `## [x.y.z] - fecha` (con `### EN` y `### ES`)
a [`CHANGELOG.md`](CHANGELOG.md), haz commit y sube una etiqueta `vX.Y.Z`. El workflow *Release* de GitHub lo comprueba todo, genera los zips
y publica la versión con notas bilingües.

## Licencia

[MIT](LICENSE) © EderyRAV
