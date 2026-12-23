// Modal dialogs (sheets, guide, menus): open them with openDialog() so that
// - the phone's "back" (gesture or button) closes the top one instead of leaving the app: every open
//   dialog adds a history entry, popstate closes the top one, closing with a button drops the entry;
// - the page behind stays still (iOS ignores overflow: hidden while touching).
const stack = [];
let skip = 0;
let lockY = null;

function syncLock() {
  const open = !!document.querySelector('dialog[open]');
  const b = document.body.style;
  if (open && lockY === null) {
    lockY = window.scrollY;
    Object.assign(b, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' });
  } else if (!open && lockY !== null) {
    Object.assign(b, { position: '', top: '', left: '', right: '', width: '' });
    window.scrollTo(0, lockY); lockY = null;
  }
}

export function openDialog(d) {
  if (!d) return;
  if (!d.open) d.showModal();
  syncLock();
  if (stack.includes(d)) return;
  stack.push(d); history.pushState({ madiaSheet: stack.length }, '');
  d.addEventListener('close', () => {
    syncLock();
    const i = stack.indexOf(d); if (i < 0) return;
    stack.splice(i, 1);
    if (history.state && history.state.madiaSheet) { skip++; history.back(); }
  }, { once: true });
}

// A dialog made on the fly: one per id, closed by a tap on the backdrop.
export function makeDialog(id, className = 'sheet') {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement('dialog'); d.className = className; d.id = id;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  }
  return d;
}

export function initDialogs() {
  addEventListener('popstate', () => {
    if (skip) { skip--; return; }
    const d = stack.pop(); if (d && d.open) d.close();
  });
}
