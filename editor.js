(() => {
  const editor = document.getElementById('editor');
  const status = document.getElementById('status');
  const count = document.getElementById('count');
  let composing = false;
  const CONVERSION_INTERVAL = 10000;

  const say = message => { status.textContent = message; };
  const textOf = () => editor.innerText.replace(/\r/g, '');
  const updateCount = () => { count.textContent = `${textOf().length.toLocaleString()} characters`; };

  function makeLegacy(value) {
    const span = document.createElement('span');
    span.className = 'devlys';
    span.textContent = unicodeToDevlys(value);
    return span;
  }

  // Find the Unicode word currently being edited at the caret. That one word
  // stays Unicode until the user moves away from it or completes it.
  function getActiveWord() {
    const selection = window.getSelection();
    if (!selection || !selection.isCollapsed || !selection.rangeCount) return null;
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !node.data || node.parentElement?.closest('.devlys')) return null;

    const offset = Math.max(0, Math.min(range.startOffset, node.data.length));
    const isWordChar = char => /[\p{L}\p{M}\p{N}_]/u.test(char);
    let start = offset;
    let end = offset;

    while (start > 0) {
      const prevChars = Array.from(node.data.slice(0, start));
      const prev = prevChars[prevChars.length - 1];
      if (!prev || !isWordChar(prev)) break;
      start -= prev.length;
    }
    while (end < node.data.length) {
      const next = String.fromCodePoint(node.data.codePointAt(end));
      if (!isWordChar(next)) break;
      end += next.length;
    }

    if (start === end) return null;
    return { node, start, end, caretOffset: offset };
  }

  function convertAllExceptActiveWord() {
    const active = getActiveWord();
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.data.length) nodes.push(node);
    }

    let converted = 0;
    for (const node of nodes) {
      if (!node.isConnected) continue;

      if (active && node === active.node) {
        const prefix = node.data.slice(0, active.start);
        const word = node.data.slice(active.start, active.end);
        const suffix = node.data.slice(active.end);
        const parent = node.parentNode;
        // Keep the active text node itself so the caret remains in the word.
        node.data = word;
        if (prefix) parent.insertBefore(makeLegacy(prefix), node);
        if (suffix) parent.insertBefore(makeLegacy(suffix), node.nextSibling);
        if (prefix || suffix) converted++;
      } else {
        const parent = node.parentNode;
        parent.replaceChild(makeLegacy(node.data), node);
        converted++;
      }
    }

    updateCount();
    return converted;
  }

  editor.addEventListener('compositionstart', () => { composing = true; });
  editor.addEventListener('compositionend', () => { composing = false; updateCount(); });
  editor.addEventListener('input', updateCount);

  document.getElementById('convertAll').addEventListener('click', () => {
    if (composing) return say('Finish Hindi keyboard composition first.');
    const converted = convertAllExceptActiveWord();
    say(converted ? 'All text except the word being typed was converted.' : 'No other text to convert.');
    editor.focus();
  });

  document.getElementById('copyText').addEventListener('click', async () => {
    if (!composing) convertAllExceptActiveWord();
    const value = textOf();
    try { await navigator.clipboard.writeText(value); say('DevLys text copied.'); }
    catch { say('Clipboard access unavailable. Select the text and copy manually.'); }
  });

  document.getElementById('downloadText').addEventListener('click', () => {
    if (!composing) convertAllExceptActiveWord();
    const blob = new Blob([textOf()], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'rajkaj-devlys-document.txt';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    say('TXT file downloaded.');
  });

  document.getElementById('newDoc').addEventListener('click', () => {
    if (!textOf().trim() || confirm('Start a new document? Current text will be cleared.')) {
      editor.replaceChildren(); updateCount(); say('New document ready.'); editor.focus();
    }
  });

  // Fixed cadence: re-run Unicode -> DevLys conversion over all existing text,
  // including text already inside .devlys spans, but protect the active word.
  setInterval(() => {
    if (composing) return;
    const converted = convertAllExceptActiveWord();
    if (converted) say('Document reconverted; current word left in Unicode.');
  }, CONVERSION_INTERVAL);

  updateCount();
})();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
