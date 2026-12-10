# RajKaj Live DevLys Editor

A separate offline-capable editor that accepts Unicode Hindi input and converts **all remaining Unicode text in the document every 10 seconds** using the RajKaj Converter's Unicode-to-DevLys 010 mapping.

## Install in the existing GitHub repository

1. Copy this entire `rajkaj-live-editor` folder into the root of `PiyushYadav/rajkaj-converter`.
2. Copy the existing `DevLys010.woff2` and `DevLys010.woff` font files from the repository root into this folder.
3. Commit and push the folder.
4. Open `https://piyushyadav.github.io/rajkaj-converter/rajkaj-live-editor/`.
5. On iPhone Safari, use Share → Add to Home Screen. Open once online so the app shell and font can be cached.

## Behaviour

- Every 10 seconds, the editor scans the entire document and converts every remaining Unicode text node to DevLys 010.
- The timer uses a fixed 10-second interval; it does not restart when you type.
- Unicode text typed or pasted between passes is converted on the next pass.
- Existing DevLys text is not converted again.
- The Convert pending text button, Copy DevLys, and Download .txt also convert all remaining Unicode text immediately.
- A conversion pass is skipped while the Hindi keyboard's IME composition is active.

## Files

- `index.html` — editor page
- `editor.css` — UI and DevLys font-face declaration
- `editor.js` — 10-second whole-document conversion, copy, and TXT export
- `converter-engine.js` — Unicode-to-DevLys conversion engine
- `manifest.json` and `service-worker.js` — install/offline support

The editor requires a Unicode Hindi keyboard. The output is legacy DevLys text; open/use it with DevLys 010 selected in the target application.
