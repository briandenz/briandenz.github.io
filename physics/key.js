// The key at the top of physics.html: one mark for each load.
(() => {
  K.fig('key-view', (x, w) => {
    const items = [['load', 'your force'], ['push', 'squeezed'], ['pull', 'stretched'], ['slide', 'sliding'], ['water', 'water']], n = w < 420 ? 3 : 5, W = w / n;
    items.forEach(([k, s], i) => {
      const X = (i % n + .5) * W, Y = 24 + (i / n | 0) * 66, a = Math.min(26, W * .22);
      if (k === 'load') K.arrow(x, X - a, Y, X + a, Y, k); else if (k === 'slide') K.slide(x, X, Y, 0, a * 1.6); else if (k === 'water') for (const d of [-14, 0, 14]) K.drop(x, X + d, Y, 6); else K.pair(x, X, Y, 0, a, k, 4);
      K.text(x, s, X, Y + 28, { align: 'center' });
    });
  });
})();
