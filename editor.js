(() => {
  const editor = document.getElementById('editor');
  const status = document.getElementById('status');
  const count = document.getElementById('count');
  let composing = false;
  const CONVERSION_INTERVAL = 10000;

  const say = message => { status.textContent = message; };
  const textOf = () => editor.innerText.replace(/\r/g, '');
  const updateCount = () => { count.textContent = `${textOf().length.toLocaleString()} characters`; };
  const makeLegacy = value => {
    const span = document.createElement('span');
    span.className = 'devlys';
    span.textContent = unicodeToDevlys(value);
    return span;
  };

  // Convert every remaining Unicode text node, not just the word near the caret.
  // Existing .devlys spans are already encoded and are deliberately skipped.
  function convertPendingNodes() {
    const selection = window.getSelection();
    const caretNode = selection && selection.rangeCount && selection.isCollapsed
      ? selection.getRangeAt(0).startContainer : null;
    let caretReplacement = null;
    let converted = 0;

    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.data.length && !node.parentElement?.closest('.devlys')) nodes.push(node);
    }

    for (const node of nodes) {
      const span = makeLegacy(node.data);
      node.parentNode.replaceChild(span, node);
      converted++;
      if (node === caretNode) caretReplacement = span;
    }

    // Keep typing position usable after the text node under the caret is replaced.
    if (caretReplacement && selection) {
      const range = document.createRange();
      range.setStartAfter(caretReplacement);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    updateCount();
    return converted;
  }

  editor.addEventListener('compositionstart', () => { composing = true; });
  editor.addEventListener('compositionend', () => { composing = false; updateCount(); });
  editor.addEventListener('input', updateCount);

  // Native paste is retained. Any pasted Unicode text is converted on the next
  // 10-second pass, together with all other unconverted Unicode text.
  document.getElementById('convertAll').addEventListener('click', () => {
    const converted = convertPendingNodes();
    say(converted ? 'All remaining text converted to DevLys 010.' : 'No Unicode text left to convert.');
    editor.focus();
  });

  document.getElementById('copyText').addEventListener('click', async () => {
    convertPendingNodes();
    const value = textOf();
    try { await navigator.clipboard.writeText(value); say('DevLys text copied.'); }
    catch { say('Clipboard access unavailable. Select the text and copy manually.'); }
  });

  document.getElementById('downloadText').addEventListener('click', () => {
    convertPendingNodes();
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

  // Fixed cadence: every 10 seconds convert ALL Unicode text in the document.
  // Skip a tick during active IME composition to avoid interrupting Hindi input.
  setInterval(() => {
    if (composing) return;
    const converted = convertPendingNodes();
    if (converted) say('All text converted to DevLys 010.');
  }, CONVERSION_INTERVAL);

  updateCount();
})();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
