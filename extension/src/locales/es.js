/* Español */
(() => {
  'use strict';
  const YX = globalThis.__YX;
  if (!YX || !YX.i18n) return;

  YX.i18n.register('es', 'Español', {
    // --- general
    'fab.title': 'Yodayo Extra Settings: fondo, imagen del chat y traducción',
    'panel.sub': 'Chat {id}… · los cambios son solo de este chat',
    'common.close': 'Cerrar',
    'common.reset': 'Restablecer ajustes',
    'lang.label': 'Idioma',
    'lang.auto': 'Automático',

    // --- tabs
    'tab.background': 'Fondo',
    'tab.chatImage': 'Imagen del chat',
    'tab.translate': 'Traducir',
    'tab.extras': 'Extras',

    // --- extras tab
    'x.instant': 'Respuestas al instante (sin animación de escritura y sin pausarse al cambiar de pestaña)',
    'x.export': 'Descargar el historial del chat (JSON)',
    'x.exportNote': 'Guarda todos los mensajes desde el principio. El archivo se crea en tu equipo. Los enlaces de las imágenes caducan en cerca de una hora: descarga las que quieras conservar.',
    'x.exporting': 'Leyendo el historial… {n} mensajes',
    'x.exported': '✔ Guardado {file} ({n} mensajes)',

    // --- background tab
    'bg.customize': 'Personalizar el fondo de este chat',
    'bg.empty': 'Este chat no tiene fondo: sube o pega una imagen',
    'fit.cover': 'Cubrir',
    'fit.contain': 'Completa',
    'fit.fill': 'Estirar',
    'slider.zoom': 'Zoom',
    'slider.x': 'Posición X',
    'slider.y': 'Posición Y',

    // --- chat image tab
    'img.customize': 'Personalizar la imagen de este chat',
    'img.hide': 'Ocultar la imagen del chat',
    'img.flip': 'Voltear horizontalmente',
    'img.empty': 'Este chat no trae imagen: sube o pega la tuya (mejor PNG/WebP con fondo transparente)',

    // --- image slot (shared by both tabs)
    'slot.upload': 'Subir imagen',
    'slot.paste': 'Pegar',
    'slot.remove': 'Quitar la mía',
    'slot.mine': 'Tu imagen',
    'slot.original': 'Original del sitio',
    'slot.hint': 'Haz clic aquí y pega una imagen (Ctrl+V), o arrástrala encima',

    // --- buttons on the chat's generated pictures
    'pic.background': 'Usar de fondo',
    'pic.chatImage': 'Usar de imagen del chat',

    // --- toasts
    'toast.imageSaved': 'Imagen guardada para este chat',
    'toast.imageError': 'No pude leer ni guardar esa imagen',
    'toast.imageRestored': 'Vuelve la imagen original del sitio',
    'toast.noClipImage': 'No hay ninguna imagen en el portapapeles',
    'toast.clipDenied': 'No pude leer el portapapeles: haz clic en el recuadro y pulsa Ctrl+V',
    'toast.undone': 'Mensaje restaurado',
    'toast.promptRestored': 'Prompt por defecto restaurado',
    'toast.noMessage': 'No encontré ningún mensaje para traducir',

    // --- translate tab
    'tr.note': 'Usa el botón 🌐 que aparece junto a los 3 puntos (⋯) de cada mensaje. {placeholder} se reemplaza por el texto del mensaje. Ojo: Yodayo no guarda mensajes de más de {max} caracteres.',
    'tr.restorePrompt': 'Restaurar el prompt por defecto',
    'tr.autoSave': 'Guardar automáticamente (pulsar el ✓ por mí)',
    'tr.noEmDash': 'Quitar el símbolo — de la traducción',
    'tr.straightQuotes': 'Cambiar “comillas curvas” por "rectas"',
    'tr.wrapNarration': 'Envolver en *…* las líneas que no traen * ni "',
    'tr.unfence': 'Quitar ``` si pegas un bloque de código',
    'tr.translateLast': 'Traducir el último mensaje',
    'tr.undoLast': '↩ Deshacer última traducción',

    // --- translation window
    'btn.translate': 'Traducir este mensaje (Yodayo Extra Settings)',
    'btn.translateLocked': 'Yodayo no deja editar este mensaje: puedes copiarlo para traducirlo, pero no guardar la traducción',
    'pop.locked': '⚠ Yodayo no deja editar este mensaje, así que la traducción no se puede guardar en él. Puedes copiarlo (paso 1) para leerlo en tu IA.',
    'pop.finding': 'Buscando el mensaje…',
    'pop.title': 'Traducir mensaje',
    'pop.titleBy': 'Traducir mensaje de {author}',
    'pop.copy': '1 · Copiar prompt + mensaje',
    'pop.placeholder': '2 · Pega aquí la traducción de tu IA (Ctrl+V)…',
    'pop.counter': '{n} / {max} caracteres (límite de Yodayo por mensaje)',
    'pop.shorten': 'Copiar prompt para acortar',
    'pop.shortenTip': 'Yodayo no acepta más de {max} caracteres por mensaje: copia un prompt para que tu IA acorte la traducción',
    'pop.apply': '3 · Aplicar y guardar',
    'pop.applyNoSave': '3 · Poner en el editor',
    'pop.undo': '↩ Deshacer',
    'pop.hint': 'Pulsa 1, traduce en tu IA y vuelve a pegar el resultado.',
    'pop.msgNotFound': 'No encuentro ese mensaje en pantalla. Desplázate hasta él y ábrelo otra vez.',
    'pop.cantRead': 'No pude leer el texto del mensaje.',
    'pop.copied': 'Copiado ({n} caracteres). Pégalo en tu IA y vuelve con la traducción.',
    'pop.copyFail': 'El navegador no me dejó copiar al portapapeles.',
    'pop.copiedShorten': 'Copiado. Pégalo en tu IA, trae el resumen y pégalo otra vez aquí.',
    'pop.empty': 'No hay traducción que aplicar: el cuadro está vacío.',
    'pop.opening': 'Abriendo el editor del mensaje…',
    'pop.saved': '✔ Traducción guardada en el mensaje.',
    'pop.inEditor': 'Texto puesto en el editor. Pulsa el ✓ del mensaje para guardarlo.',
    'pop.unverified': 'Se pulsó el ✓, pero aún no veo el texto nuevo en el mensaje. Revísalo.',
    'pop.restoring': 'Restaurando el texto original…',
    'pop.restored': '↩ Mensaje restaurado.',

    // --- errors thrown while automating Yodayo's editor
    'err.noDots': 'No encontré el botón de los 3 puntos de ese mensaje.',
    'err.noMenu': 'El menú de los 3 puntos no se abrió.',
    'err.noEdit': 'Yodayo no ofrece la opción Edit en este mensaje (su menú solo trae: {names}). En algunos chats Yodayo bloquea el primer mensaje del personaje, y ahí no se puede traducir.',
    'err.noTextarea': 'Se pulsó Edit pero no apareció el editor.',
    'err.locked': 'Yodayo no deja editar este mensaje, así que la traducción no se puede guardar en él.',
    'err.noChat': 'Primero abre un chat.',
    'err.export': 'Yodayo no devolvió el historial (error {status}). Recarga la página y vuelve a intentar.',
    'err.noCheck': 'No encontré el botón ✓ para guardar. El texto quedó en el editor: guárdalo a mano.',
    'err.tooLong': 'La traducción tiene {n} caracteres y Yodayo solo acepta hasta {max} por mensaje. Acórtala (usa el botón de abajo para pedirle a tu IA que la resuma).',
    'err.rejected': 'Yodayo rechazó el cambio ("Couldn\'t edit this message"). El mensaje quedó como estaba; tu texto sigue aquí. Longitud enviada: {n}/{max}.',
    'err.saveFailed': 'Yodayo no cerró el editor tras el ✓. El texto sigue en el editor del mensaje: revísalo.',
    'err.noUndo': 'No hay nada que deshacer en este chat.',
    'err.noCard': 'Ese mensaje no está a la vista: desplázate hasta él y vuelve a intentar.',

    // --- prompts sent to the user's own AI (editable in the Translate tab)
    'prompt.default':
      'Traduce a español el siguiente chat, respeta los símbolos * y " según corresponda, sino lo tiene agrégalos, '
      + 'usa " para iniciar y terminar los textos que forman parte del dialogo por ejemplo:[ Lily: "Hola!" ] '
      + 'además usa * para lo demás que no sean diálogos, siempre usa salto de linea para diferenciar de diálogos y lo demás. '
      + 'no uses el símbolo — \n[CHAT A TRADUCIR]',
    'prompt.shorten':
      'Acorta el siguiente texto a un máximo de {max} caracteres. Conserva el sentido, los saltos de línea y el formato '
      + '(usa " para los diálogos y * para todo lo demás) y no uses el símbolo —. Devuélvelo solo, sin explicaciones:\n{text}',
  });
})();
