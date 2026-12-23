/* Compact QR encoder for invite links. Byte mode, ECC M, versions 1-15. */
(function (global) {
  const ECC_M = 0;
  const PAD0 = 0xec;
  const PAD1 = 0x11;

  // Total codewords, ECC per block, group1 blocks, group1 data, group2 blocks, group2 data for ECC M.
  const VERSIONS = [
    null,
    [26, 10, 1, 16, 0, 0],
    [44, 16, 1, 28, 0, 0],
    [70, 26, 1, 44, 0, 0],
    [100, 18, 2, 32, 0, 0],
    [134, 24, 2, 43, 0, 0],
    [172, 16, 4, 27, 0, 0],
    [196, 18, 4, 31, 0, 0],
    [242, 22, 2, 38, 2, 39],
    [292, 22, 3, 36, 2, 37],
    [346, 26, 4, 43, 1, 44],
    [404, 30, 1, 50, 4, 51],
    [466, 22, 6, 36, 2, 37],
    [532, 22, 8, 37, 1, 38],
    [581, 24, 4, 40, 5, 41],
    [655, 24, 5, 41, 5, 42]
  ];

  const ALIGN = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70]
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGf() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (!a || !b) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const ecc = new Array(ecLen).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ ecc[0];
      ecc.shift();
      ecc.push(0);
      if (!factor) continue;
      for (let j = 0; j < gen.length - 1; j++) {
        ecc[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return ecc;
  }

  function dataCapacity(version) {
    const spec = VERSIONS[version];
    return spec[2] * spec[3] + spec[4] * spec[5];
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v < VERSIONS.length; v++) {
      const countBits = v < 10 ? 8 : 16;
      const needed = 4 + countBits + byteLen * 8 + 4;
      if (Math.ceil(needed / 8) <= dataCapacity(v)) return v;
    }
    return 0;
  }

  function encodeBytes(text) {
    const bytes = [];
    const raw = unescape(encodeURIComponent(String(text || '')));
    for (let i = 0; i < raw.length; i++) bytes.push(raw.charCodeAt(i) & 0xff);
    const version = chooseVersion(bytes.length);
    if (!version) throw new Error('Invite link is too long for the QR encoder.');
    const spec = VERSIONS[version];
    const capacity = dataCapacity(version);
    const bits = [];
    function put(value, len) {
      for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
    }
    put(0x4, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(b => put(b, 8));
    const maxBits = capacity * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    let pad = 0;
    while (data.length < capacity) {
      data.push(pad ? PAD1 : PAD0);
      pad ^= 1;
    }

    const blocks = [];
    let offset = 0;
    for (let i = 0; i < spec[2]; i++) {
      const block = data.slice(offset, offset + spec[3]);
      offset += spec[3];
      blocks.push({ data: block, ecc: rsEncode(block, spec[1]) });
    }
    for (let i = 0; i < spec[4]; i++) {
      const block = data.slice(offset, offset + spec[5]);
      offset += spec[5];
      blocks.push({ data: block, ecc: rsEncode(block, spec[1]) });
    }

    const interleaved = [];
    const maxData = Math.max(spec[3], spec[5] || 0);
    for (let i = 0; i < maxData; i++) {
      blocks.forEach(block => {
        if (i < block.data.length) interleaved.push(block.data[i]);
      });
    }
    for (let i = 0; i < spec[1]; i++) {
      blocks.forEach(block => interleaved.push(block.ecc[i]));
    }
    return { version: version, codewords: interleaved };
  }

  function sizeFor(version) {
    return 21 + (version - 1) * 4;
  }

  function makeMatrix(version) {
    const n = sizeFor(version);
    const modules = Array.from({ length: n }, () => Array(n).fill(null));
    const reserved = Array.from({ length: n }, () => Array(n).fill(false));

    function set(r, c, dark, reserve) {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      modules[r][c] = !!dark;
      if (reserve) reserved[r][c] = true;
    }

    function finder(r, c) {
      for (let y = -1; y <= 7; y++) {
        for (let x = -1; x <= 7; x++) {
          const rr = r + y;
          const cc = c + x;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          const on = x >= 0 && x <= 6 && y >= 0 && y <= 6 &&
            (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
          set(rr, cc, on, true);
        }
      }
    }

    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) {
      set(6, i, i % 2 === 0, true);
      set(i, 6, i % 2 === 0, true);
    }

    const aligns = ALIGN[version];
    for (let i = 0; i < aligns.length; i++) {
      for (let j = 0; j < aligns.length; j++) {
        const r = aligns[i];
        const c = aligns[j];
        if ((r === 6 && c === 6) || (r === 6 && c === n - 7) || (r === n - 7 && c === 6)) continue;
        for (let y = -2; y <= 2; y++) {
          for (let x = -2; x <= 2; x++) {
            const on = Math.max(Math.abs(x), Math.abs(y)) !== 1;
            set(r + y, c + x, on, true);
          }
        }
      }
    }

    set(n - 8, 8, true, true);

    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        reserved[8][i] = true;
        reserved[i][8] = true;
      }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][n - 1 - i] = true;
      reserved[n - 1 - i][8] = true;
    }

    if (version >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          reserved[i][n - 11 + j] = true;
          reserved[n - 11 + j][i] = true;
        }
      }
    }

    return { n: n, modules: modules, reserved: reserved };
  }

  function maskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function placeData(grid, codewords, mask) {
    const n = grid.n;
    let bit = 0;
    const total = codewords.length * 8;
    function nextBit() {
      if (bit >= total) return 0;
      const value = (codewords[bit >> 3] >>> (7 - (bit & 7))) & 1;
      bit++;
      return value;
    }
    let upward = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < n; i++) {
        const row = upward ? n - 1 - i : i;
        for (let k = 0; k < 2; k++) {
          const c = col - k;
          if (grid.reserved[row][c]) continue;
          let dark = nextBit() === 1;
          if (maskBit(mask, row, c)) dark = !dark;
          grid.modules[row][c] = dark;
        }
      }
      upward = !upward;
    }
  }

  function bchFormat(data) {
    let d = data << 10;
    for (let i = 4; i >= 0; i--) {
      if ((d >>> (i + 10)) & 1) d ^= 0x537 << i;
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersion(version) {
    let d = version << 12;
    for (let i = 5; i >= 0; i--) {
      if ((d >>> (i + 12)) & 1) d ^= 0x1f25 << i;
    }
    return (version << 12) | d;
  }

  function placeFormat(grid, mask) {
    const bits = bchFormat((ECC_M << 3) | mask);
    const n = grid.n;
    for (let i = 0; i < 15; i++) {
      const dark = ((bits >>> (14 - i)) & 1) === 1;
      if (i < 6) grid.modules[8][i] = dark;
      else if (i === 6) grid.modules[8][7] = dark;
      else if (i === 7) grid.modules[8][8] = dark;
      else if (i === 8) grid.modules[7][8] = dark;
      else grid.modules[14 - i][8] = dark;

      if (i < 8) grid.modules[n - 1 - i][8] = dark;
      else grid.modules[8][n - 15 + i] = dark;
    }
    grid.modules[n - 8][8] = true;
  }

  function placeVersion(grid, version) {
    if (version < 7) return;
    const bits = bchVersion(version);
    const n = grid.n;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = i % 3;
      grid.modules[r][n - 11 + c] = dark;
      grid.modules[n - 11 + c][r] = dark;
    }
  }

  function penalty(modules) {
    const n = modules.length;
    let score = 0;
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (modules[r][c] === modules[r][c - 1]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (modules[r][c] === modules[r - 1][c]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
      }
    }
    const pattern = [true, false, true, true, true, false, true];
    function match(seq, start) {
      for (let i = 0; i < 7; i++) if (seq[start + i] !== pattern[i]) return false;
      const left = start >= 4 && seq.slice(start - 4, start).every(v => !v);
      const right = start + 11 <= seq.length && seq.slice(start + 7, start + 11).every(v => !v);
      return left || right;
    }
    for (let r = 0; r < n; r++) {
      for (let c = 0; c <= n - 7; c++) if (match(modules[r], c)) score += 40;
    }
    for (let c = 0; c < n; c++) {
      const col = modules.map(row => row[c]);
      for (let r = 0; r <= n - 7; r++) if (match(col, r)) score += 40;
    }
    let dark = 0;
    modules.forEach(row => row.forEach(v => { if (v) dark++; }));
    const percent = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
  }

  function encode(text, forcedMask) {
    const packed = encodeBytes(text);
    let best = null;
    const masks = forcedMask == null ? [0, 1, 2, 3, 4, 5, 6, 7] : [forcedMask];
    for (let mi = 0; mi < masks.length; mi++) {
      const mask = masks[mi];
      const grid = makeMatrix(packed.version);
      placeData(grid, packed.codewords, mask);
      placeFormat(grid, mask);
      placeVersion(grid, packed.version);
      const score = penalty(grid.modules);
      if (!best || score < best.score) best = { score: score, modules: grid.modules, version: packed.version };
    }
    return best;
  }

  function draw(canvas, text, opts) {
    if (!canvas) return null;
    const extra = opts || {};
    const qr = encode(text);
    const quiet = extra.quiet == null ? 4 : extra.quiet;
    const scale = extra.scale || 4;
    const n = qr.modules.length;
    const dim = (n + quiet * 2) * scale;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = extra.light || '#ffffff';
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = extra.dark || '#000000';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    canvas.setAttribute('aria-label', extra.label || 'Invite QR code');
    return qr;
  }

  global.RavenloftQR = { encode: encode, draw: draw };
})(window);
