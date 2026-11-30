/* Runs only in the dedicated, sandboxed custom-template document. */
(() => {
  'use strict';
  if (window.parent === window) return;
  const parentOrigin = window.location.origin;
  function receive(event) {
    if (event.source !== window.parent || event.origin !== parentOrigin ||
        event.data?.type !== 'mp-custom-template-render' || typeof event.data.html !== 'string') return;
    window.removeEventListener('message', receive);
    // The HTTP sandbox and the iframe's sandbox remain in force. The supplied
    // document additionally carries a storage-origin-specific meta policy.
    document.open();
    document.write(event.data.html);
    document.close();
  }
  window.addEventListener('message', receive);
  window.parent.postMessage({ type: 'mp-custom-template-ready' }, parentOrigin);
})();
