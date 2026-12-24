// A link to a glossary word opens a small box beside the link. Without this script, or if the glossary does not load, it is a normal link.
(() => {
  let words, box, from, turn = 0;
  const load = () => words ??= fetch('glossary.html').then(r => { if (!r.ok) throw r; return r.text() }).then(t => new DOMParser().parseFromString(t, 'text/html')).catch(e => { words = null; throw e });
  const close = back => { turn++; if (!box) return; box.remove(); box = null; if (back) from.focus({ preventScroll: true }) };
  function place() {
    const lines = from.getClientRects(), a = lines[0], z = lines[lines.length - 1], w = document.documentElement.clientWidth;
    box.style.left = Math.max(8, Math.min(z.left, w - box.offsetWidth - 8)) + scrollX + 'px';
    const above = z.bottom + 6 + box.offsetHeight > innerHeight && a.top - 6 - box.offsetHeight > 0;
    box.style.top = (above ? a.top - 6 - box.offsetHeight : z.bottom + 6) + scrollY + 'px';
  }
  async function open(link) {
    const inside = box?.contains(link), n = ++turn, href = link.href; let entry;
    try { entry = (await load()).getElementById(decodeURIComponent(new URL(href).hash.slice(1))) } catch { }
    if (n !== turn) return;
    if (!entry) return void (location.href = href);
    if (!inside) from = link;
    box?.remove(); box = document.createElement('div');
    box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', entry.querySelector('b').textContent);
    box.style.cssText = 'position:absolute;z-index:9;box-sizing:border-box;width:20em;max-width:calc(100vw - 16px);max-height:80vh;overflow:auto;padding:.8em 1em;border:1px solid #000;background:#fff;outline:0';
    const dl = document.createElement('dl'), all = document.createElement('a');
    dl.style.margin = '0 0 .6em'; dl.append(...[...entry.childNodes].map(c => document.importNode(c, true)));
    dl.querySelectorAll('dd').forEach(d => d.style.margin = '.3em 0 0');
    dl.querySelectorAll('a[href^="#"]').forEach(a => a.setAttribute('href', 'glossary.html' + a.getAttribute('href')));
    all.href = href; all.textContent = 'Glossary'; all.dataset.page = '';
    box.append(dl, all); document.body.append(box); place(); box.focus({ preventScroll: true });
  }
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="glossary.html#"]');
    if (a && !('page' in a.dataset) && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); return box && a === from ? close(true) : void open(a) }
    if (box && !box.contains(e.target)) close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && box) close(true) });
  addEventListener('resize', () => box && place());
})();
