// The heart QR. A normal QR code turned 45 degrees fills the square of the heart; the two round
// tops are filled with matching squares that carry no data. Dark squares on a silver heart, so any
// phone reads it. heartQR(text) gives SVG markup drawn around 0,0 and its size.
// Needs qrcode-generator (window.qrcode).
window.heartQR = (text, {ink = '#101113', metal = 'url(#silver)', level = 'M', quiet = 2} = {}) => {
  const q = qrcode(0, level); q.addData(text); q.make();
  const n = q.getModuleCount(), N = n + quiet * 2, r = N / 2;
  let d = '', s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const cell = (x, y) => { d += `M${x} ${y}h1v1h-1z`; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) cell(x + quiet, y + quiet);
  // decoration in the two round tops, kept clear of the code itself
  for (let y = -Math.ceil(r); y < -1; y++) for (let x = 0; x < N; x++) {
    const far = Math.max(...[[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(p => Math.hypot(p[0] - r, p[1])));
    if (far > r - 1.4) continue;
    if (rnd() < .5) cell(x, y);
    if (rnd() < .5) cell(y, x);
  }
  const shape = `M${N} ${N}V0A${r} ${r} 0 0 0 0 0A${r} ${r} 0 0 0 0 ${N}Z`;
  const w = N * (Math.SQRT1_2 + 1), h = N * (Math.SQRT2 * .75 + .5);
  // centre of the heart's box, measured from the middle of the square
  const cy = (N * Math.SQRT1_2 - N * (Math.SQRT2 / 4 + .5)) / 2;
  return {n, w, h, svg: `<g transform="translate(0 ${-cy}) rotate(45) translate(${-r} ${-r})"><path d="${shape}" fill="${metal}"/><path d="${d}" fill="${ink}" shape-rendering="crispEdges"/></g>`};
};
