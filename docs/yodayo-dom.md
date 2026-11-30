# How Yodayo's chat page is built (measured on 2026-11-30)

Notes for maintainers. Yodayo can change its markup at any time; when something stops working, this is where to start.
The code that depends on each point is named in parentheses.

Yodayo is Next.js (App Router) + Tailwind + react-virtuoso. The chat route is `/tavern/chat/<uuid>`.
Moving between chats happens **without a page reload** (`window.next.router.push`), so `main.js` watches the route
(MutationObserver, the `navigation` event, `popstate` and a 1.5 s timer).

Site CSP: `img-src 'self' blob: data: *.yodayo.com …`, `style-src 'unsafe-inline'`, `upgrade-insecure-requests`.
→ your own images (data URLs) and inline styles work; you **cannot** load anything from `http://localhost`.
This is also why the extension stores images as data URLs.

## moescape.ai

[moescape.ai](https://moescape.ai) is the same app as yodayo.com (same Next.js build, same markup and CSS classes, same
backend: a chat has the same id on both sites). Measured on 2026-11-30:

- Chat URLs are `/tavern/chat/<uuid>` and, in the Spanish version of the site, `/es/tavern/chat/<uuid>`. `YX.chatId()` is not
  anchored to the start of the path, so both work.
- The site's own texts follow the site's language: the ⋯ menu reads *Editar · Crear rama desde aquí · Copiar* on `/es/`.
  The extension recognises *Edit* by its pencil icon first and by the word (English, Spanish and a few more) second.
- The error toast follows the language too: *"Couldn't edit this message"* / *"No se pudo editar este mensaje. Inténtalo de nuevo"*
  (with a *Dismiss* / *Cerrar* button). `applyText` therefore also treats any new toast that appears while the editor stays
  open as a rejection.
- The "first message has no *Edit*" case (below) happens on both sites for the same chat.

## Background ("fondo" in the code)

`<main class="fixed … bg-primaryBg">` starts with two `<div class="absolute inset-0 z-[-1] …">` layers whose
`background-image` is set **inline** (`style="background-image: url(...); opacity: 1; transform: none;"`):

| layer | classes | size / position |
|---|---|---|
| blurred | `bg-cover bg-center blur-xl` | cover / center |
| sharp | `bg-no-repeat bg-cover bg-left` | cover / **left** ← why only part of the image is sometimes visible |

How they are found (`visuals.js`): direct children of `main`, `position:absolute`, with `url(` in `background-image`
and at least 90 % of the viewport; the one with a `filter: blur` is the blurred one.
When restoring you must **put the inline `background-image` back** (not remove it), because React set it.

## Chat image ("chatImg" in the code)

`section.container > div.relative > div.pointer-events-none.absolute.inset-0.mt-16.overflow-hidden`
(in landscape: `inset-y-0 left-0 w-1/2`) is the container. It **always exists**, but it is empty when the character has
no image. With an image it holds
`div.absolute.inset-0.flex.justify-center > div.flex-none > img.mx-auto.h-full.w-auto.object-contain.object-bottom`.
The extension hides that `<img>` (`visibility:hidden`) and draws its own inside the same container.

## Messages (`translate.js`)

- List: `[data-testid="virtuoso-item-list"]` → children `div[data-index][data-item-index]` (one per message).
- Card: `div.rounded-xl.border.backdrop-blur-sm`. Header: ▶ + name (`a[href*="/tavern/characters/"]`) and, on the right,
  the ⋯ menu (`button[data-prevent-progress]`, icon `path d="M6.75 12a.75.75 0 1 1-1.5 0 …"`).
- Text: `div[translate="yes"].space-y-1.5.break-words` → one `<p>` per paragraph; narration is in `span.italic`
  (the same as `*…*` in the raw text) and dialogue keeps its literal `"`.
  Rebuilding the markdown from the DOM matches the editor's raw text **exactly**.
- ⋯ menu (portal, `[data-floating-ui-focusable]`): **Edit · Revert · Branch from here · Copy**.
  The extension finds *Edit* by its pencil icon (`path d="m16.862 4.487 …"`) and falls back to the label text.
- Editor: the `<textarea>` (no `placeholder`) takes the place of the text and grows to the full height of the content
  (`transition-all`). The **✕** (`path d="M6 18 18 6M6 6l12 12"`) and **✓** (`path d="m4.5 12.75 6 6 9-13.5"`,
  `bg-primaryBtn`) buttons are **outside the card**, in a sibling `div.flex.gap-4` aligned to the bottom:
  with a long text they ended up off-screen.
- Writing into the textarea from a script: use the native setter of `HTMLTextAreaElement.prototype.value` and
  dispatch `input` (React treats it as a user change).
- After pressing ✓ the text takes ~0.5 s to repaint, so wait before verifying.

## Length limit

`Edit` → ✓ with **more than 4096 characters** fails: the toast **"Couldn't edit this message, please try again"** appears
with a *Dismiss* button and the editor stays open. Measured: 4080 ✓, 4096 ✓, 4097 ✗, 4124 ✗.
The edit textarea has no `maxLength` and ✓ is never disabled, so the page gives no warning beforehand.
(The box for writing *new* messages does have `maxlength=2000`.)

## The first message sometimes has no *Edit*

Reproduced on 2026-11-30. In a freshly created chat the ⋯ menu of the character's greeting only offers
**Branch from here · Copy**; in another chat the same greeting offers **Edit · Branch from here · Copy**.
The markup is identical in both; the difference is in React: the `Message` component receives `isEditable: false`
(and the chat object has no chat-level `char_greeting`), versus `isEditable: true` (chat object with `char_greeting`).
In both chats `messages` is empty and the greeting is rendered from the character's `char_greeting`.
Which action makes a greeting editable was not determined (sending a message would cost credits, so it was not tried).
The extension detects the missing option and shows a warning (`NO_EDIT`); it never tries to work around it.

## Not observed yet

- The user's own messages and variants / regenerations (swipes) were not examined; the 🌐 button is injected into every
  card that has a ⋯ menu.

## Testing without an account

`tests/fixture/mock-chat.html` imitates the parts above with generated artwork. Serve the repo root
(`python -m http.server 8777`) and open `http://127.0.0.1:8777/tests/fixture/mock-chat.html`; it loads the extension
scripts directly, so you can try the UI, the language switch and the whole translate → apply → undo flow offline.
It is a convenience, not a substitute for trying the extension on the real site.
