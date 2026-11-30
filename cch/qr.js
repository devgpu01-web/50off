/* Tiny QR code generator (byte mode, error correction L, versions 1-10). No libraries, works offline.
   makeQR(text) -> {n, get(x, y)}      drawQR(canvas, text, px) draws it black on white with a quiet zone. */
(function () {
  const ECC = [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], BLK = [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4];
  const raw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  function rs(data, deg) {
    const g = Array(deg - 1).fill(0).concat([1]); let root = 1;
    for (let i = 0; i < deg; i++) { for (let j = 0; j < g.length; j++) { g[j] = mul(g[j], root); if (j + 1 < g.length) g[j] ^= g[j + 1]; } root = mul(root, 2); }
    const r = Array(deg).fill(0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f); }); }
    return r;
  }
  function makeQR(text) {
    const data = Array.from(new TextEncoder().encode(text)); let ver = 1, dc;
    for (;; ver++) { if (ver > 10) throw new Error("QR text too long"); dc = Math.floor(raw(ver) / 8) - ECC[ver] * BLK[ver]; if (4 + (ver < 10 ? 8 : 16) + 8 * data.length <= dc * 8) break; }
    const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(data.length, ver < 10 ? 8 : 16); data.forEach(b => put(b, 8));
    put(0, Math.min(4, dc * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    for (let p = 0xEC; bits.length < dc * 8; p ^= 0xEC ^ 0x11) put(p, 8);
    const dcw = []; for (let i = 0; i < bits.length; i += 8) dcw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    const nb = BLK[ver], ec = ECC[ver], total = Math.floor(raw(ver) / 8), shortLen = Math.floor(total / nb), nShort = nb - total % nb, blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const dl = shortLen - ec + (i < nShort ? 0 : 1), d = dcw.slice(k, k + dl); k += dl; const e = rs(d, ec); if (i < nShort) d.push(0); blocks.push(d.concat(e)); }
    const out = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ec || j >= nShort) out.push(b[i]); });
    const N = ver * 4 + 17, m = Array.from({length: N}, () => Array(N).fill(0)), f = Array.from({length: N}, () => Array(N).fill(false));
    const set = (x, y, v) => { if (x >= 0 && x < N && y >= 0 && y < N) { m[y][x] = v ? 1 : 0; f[y][x] = true; } };
    for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
    if (ver >= 2) { const n = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2, pos = [6];
      for (let p = N - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); } }
    const fmt = mask => { const d = (1 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => (b >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, 1); };
    fmt(0);
    if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (ver << 12) | r;
      for (let i = 0; i < 18; i++) { const bit = (b >>> i) & 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit); } }
    for (let i = 0, right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - v : v;
        if (!f[y][x] && i < out.length * 8) { m[y][x] = (out[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const penalty = g => { let p = 0; const rows = [], cols = [];
      for (let a = 0; a < N; a++) { rows.push(g.map(r => r[a] ? 1 : 0).join("")); }
      const lines = g.map(r => r.join("")).concat(rows);
      lines.forEach(s => { (s.match(/0{5,}|1{5,}/g) || []).forEach(run => { p += 3 + run.length - 5; }); for (const pat of ["00001011101", "10111010000"]) for (let i = s.indexOf(pat); i >= 0; i = s.indexOf(pat, i + 1)) p += 40; });
      for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) if (g[y][x] === g[y][x + 1] && g[y][x] === g[y + 1][x] && g[y][x] === g[y + 1][x + 1]) p += 3;
      const dark = g.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0); p += (Math.ceil(Math.abs(dark * 20 - N * N * 10) / (N * N)) - 1) * 10; return p; };
    let best = null, bestP = 1e9, bestMask = 0;
    for (let mk = 0; mk < 8; mk++) { const g = m.map((r, y) => r.map((v, x) => (f[y][x] ? v : v ^ (maskFn[mk](x, y) ? 1 : 0)))); const pen = penalty(g); if (pen < bestP) { bestP = pen; best = g; bestMask = mk; } }
    // write the chosen mask into the format bits
    const final = best.map(r => r.slice()), keep = {m: final};
    const setF = (x, y, v) => { final[y][x] = v ? 1 : 0; };
    { const d = (1 << 3) | bestMask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => (b >>> i) & 1;
      for (let i = 0; i <= 5; i++) setF(8, i, g(i)); setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8)); for (let i = 9; i < 15; i++) setF(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) setF(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) setF(8, N - 15 + i, g(i)); setF(8, N - 8, 1); }
    return {n: N, get: (x, y) => final[y][x] === 1};
  }
  function drawQR(canvas, text, px) {
    const q = makeQR(text), quiet = 4, cells = q.n + quiet * 2, s = Math.max(2, Math.floor((px || 220) / cells)); canvas.width = canvas.height = cells * s;
    const c = canvas.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height); c.fillStyle = "#000";
    for (let y = 0; y < q.n; y++) for (let x = 0; x < q.n; x++) if (q.get(x, y)) c.fillRect((x + quiet) * s, (y + quiet) * s, s, s);
  }
  window.makeQR = makeQR; window.drawQR = drawQR;
})();
