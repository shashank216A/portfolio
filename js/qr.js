/* ==========================================================================
   Offline SVG QR Code Generator (ISO/IEC 18004 Byte Mode, EC Level L, v1-v5)
   ========================================================================== */
(function () {
  const VERSIONS = [
    { v: 1, size: 21, dataBytes: 19, ecBytes: 7, align: [] },
    { v: 2, size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
    { v: 3, size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
    { v: 4, size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
    { v: 5, size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
  ];

  // GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGenerator(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  function encodeBytes(str) {
    const raw = new TextEncoder().encode(str);
    const ver = VERSIONS.find((c) => raw.length + 2 <= c.dataBytes) || VERSIONS[VERSIONS.length - 1];
    const maxData = ver.dataBytes;
    const payload = raw.slice(0, maxData - 2);

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(payload.length, 8); // Char count (v1-v9 uses 8 bits)
    for (let i = 0; i < payload.length; i++) pushBits(payload[i], 8);
    pushBits(0, Math.min(4, maxData * 8 - bits.length)); // Terminator
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] || 0);
      codewords.push(b);
    }
    const pad = [0xec, 0x11];
    let pIdx = 0;
    while (codewords.length < maxData) codewords.push(pad[pIdx++ % 2]);

    const ec = rsEncode(codewords, ver.ecBytes);
    const full = [...codewords, ...ec];
    return { ver, full };
  }

  function computeFormatBits(maskIdx) {
    const ecBits = 0b01; // L = 01
    const data = (ecBits << 3) | maskIdx;
    let rem = data << 10;
    const poly = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0b101010000010010;
  }

  function buildMatrix(text) {
    const { ver, full } = encodeBytes(text);
    const n = ver.size;
    const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
    const fixed = Array.from({ length: n }, () => new Uint8Array(n));

    const setMod = (r, c, v, isFixed = true) => {
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      grid[r][c] = v ? 1 : 0;
      if (isFixed) fixed[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const on =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, on ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Alignment patterns
    const coords = ver.align;
    for (const r0 of coords) {
      for (const c0 of coords) {
        if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === n - 7) || (r0 === n - 7 && c0 === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setMod(r0 + dr, c0 + dc, on ? 1 : 0);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setMod(6, i, i % 2 === 0 ? 1 : 0);
      setMod(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark module & reserve format area
    setMod(n - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!fixed[8][i]) fixed[8][i] = 1;
        if (!fixed[i][8]) fixed[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      fixed[8][n - 1 - i] = 1;
      fixed[n - 1 - i][8] = 1;
    }

    // Data bit placement (zigzag upward/downward)
    const allBits = [];
    for (const byte of full) {
      for (let b = 7; b >= 0; b--) allBits.push((byte >> b) & 1);
    }

    let bitIdx = 0;
    let dir = -1;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let row = dir === -1 ? n - 1 : 0; dir === -1 ? row >= 0 : row < n; row += dir) {
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!fixed[row][c]) {
            const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            const mask = (row + c) % 2 === 0 ? 1 : 0; // Mask 0
            grid[row][c] = bit ^ mask;
          }
        }
      }
      dir = -dir;
    }

    // Write format info (mask 0, EC L)
    const fmt = computeFormatBits(0);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      if (i < 6) grid[i][8] = bit;
      else if (i < 8) grid[i + 1][8] = bit;
      else grid[n - 15 + i][8] = bit;

      if (i < 8) grid[8][n - 1 - i] = bit;
      else if (i < 9) grid[8][7] = bit;
      else grid[8][14 - i] = bit;
    }

    return grid;
  }

  function renderSvg(text, sizePx = 210) {
    const grid = buildMatrix(String(text || ""));
    const n = grid.length;
    const quiet = 2;
    const dim = n + quiet * 2;
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${sizePx}" height="${sizePx}" role="img" aria-label="QR Code for ${String(text).replace(/"/g, "")}" style="background:#ffffff;border-radius:12px;display:block;margin:0 auto 1rem;border:1px solid var(--color-border);"><g fill="#111111">${rects}</g></svg>`;
  }

  window.PortfolioQR = { renderSvg, buildMatrix };
})();
