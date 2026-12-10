// Minimal QR Code generator (byte mode, error correction M), based on the
// well-known public-domain-style algorithm structure. Returns a boolean matrix.
const ECC_PER_BLOCK = [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28];
const NUM_BLOCKS = [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,34,35,37,38,40,43,45];
const PENALTY_N1 = 3, PENALTY_N2 = 3, PENALTY_N3 = 40, PENALTY_N4 = 10;

function getNumRawDataModules(ver: number): number {
  let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36;
  }
  return result;
}
function getNumDataCodewords(ver: number): number {
  return Math.floor(getNumRawDataModules(ver) / 8) - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver];
}
function getAlignmentPatternPositions(ver: number): number[] {
  if (ver === 1) return [];
  const numAlign = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + numAlign * 2 + 1) / (2 * numAlign - 2)) * 2;
  const result: number[] = [6];
  for (let pos = ver * 4 + 10; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

// Galois field tables
const EXP = new Array(512); const LOG = new Array(256);
{ let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
function gfMul(a: number, b: number): number { return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]; }
function reedSolomonDivisor(degree: number): number[] {
  let result = [1];
  for (let i = 0; i < degree; i++) {
    const next: number[] = [];
    for (let j = 0; j < result.length; j++) next.push(result[j]);
    next.push(0);
    const root = EXP[i];
    for (let j = 0; j < result.length; j++) next[j + 1] ^= gfMul(result[j], root);
    result = next;
  }
  return result.slice(1);
}
function reedSolomonRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ (result.shift() as number);
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
  }
  return result;
}

class BitBuffer {
  data: number[] = []; len = 0;
  append(val: number, n: number) { for (let i = n - 1; i >= 0; i--) this.appendBit((val >>> i) & 1); }
  appendBit(b: number) { this.data.push(b); this.len++; }
}

export function makeQrMatrix(text: string): boolean[][] | null {
  try {
    const dataBytes = Array.from(new TextEncoder().encode(text));
    let version = 1;
    for (; version <= 40; version++) {
      const capacityBits = getNumDataCodewords(version) * 8;
      const ccbits = version <= 9 ? 8 : version <= 26 ? 16 : 16;
      const needed = 4 + ccbits + dataBytes.length * 8;
      if (needed <= capacityBits) break;
    }
    if (version > 40) return null;
    const ccbits = version <= 9 ? 8 : 16;
    const bb = new BitBuffer();
    bb.append(0x4, 4); bb.append(dataBytes.length, ccbits);
    dataBytes.forEach(b => bb.append(b, 8));
    const capacityBits = getNumDataCodewords(version) * 8;
    bb.append(0, Math.min(4, capacityBits - bb.len));
    bb.append(0, (8 - (bb.len % 8)) % 8);
    for (let pad = 0xec; bb.len < capacityBits; pad ^= 0xec ^ 0x11) bb.append(pad, 8);
    const dataCodewords: number[] = [];
    for (let i = 0; i < bb.len; i += 8) {
      let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bb.data[i + j];
      dataCodewords.push(v);
    }
    // Split into blocks and interleave
    const numBlocks = NUM_BLOCKS[version];
    const eccLen = ECC_PER_BLOCK[version];
    const shortLen = Math.floor(dataCodewords.length / numBlocks);
    const numLong = dataCodewords.length % numBlocks;
    const blocks: number[][] = []; const eccBlocks: number[][] = [];
    const divisor = reedSolomonDivisor(eccLen);
    let offset = 0;
    for (let i = 0; i < numBlocks; i++) {
      const len = shortLen + (i >= numBlocks - numLong ? 1 : 0);
      const block = dataCodewords.slice(offset, offset + len); offset += len;
      blocks.push(block); eccBlocks.push(reedSolomonRemainder(block, divisor));
    }
    const all: number[] = [];
    const maxData = Math.max(...blocks.map(b => b.length));
    for (let i = 0; i < maxData; i++) for (const b of blocks) if (i < b.length) all.push(b[i]);
    for (let i = 0; i < eccLen; i++) for (const e of eccBlocks) all.push(e[i]);

    const size = version * 4 + 17;
    const modules: (boolean | null)[][] = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
    const setFunc = (x: number, y: number, v: boolean) => { modules[y][x] = v; isFunc[y][x] = true; };
    // Timing
    for (let i = 0; i < size; i++) { setFunc(6, i, i % 2 === 0); setFunc(i, 6, i % 2 === 0); }
    // Finder patterns
    const finder = (cx: number, cy: number) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); setFunc(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    // Alignment
    const align = getAlignmentPatternPositions(version);
    for (const ay of align) for (const ax of align) {
      if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFunc(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    // Reserve format bits
    for (let i = 0; i < 6; i++) { setFunc(8, i, true); setFunc(i, 8, true); }
    setFunc(8, 7, true); setFunc(7, 8, true); setFunc(8, 8, true);
    setFunc(8, size - 8, true); setFunc(size - 8, 8, true);
    for (let i = 9; i < 15; i++) { setFunc(8, i + 1, true); setFunc(i + 1, 8, true); }
    if (version >= 7) {
      for (let i = 0; i < 18; i++) { const bit = true; setFunc(size - 11 + (i % 3), Math.floor(i / 3), bit); setFunc(Math.floor(i / 3), size - 11 + (i % 3), bit); }
    }
    // Draw codewords
    let idx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j; const upward = ((right + 1) & 2) === 0; const y = upward ? size - 1 - vert : vert;
        if (!isFunc[y][x] && idx < all.length * 8) {
          modules[y][x] = ((all[idx >>> 3] >>> (7 - (idx & 7))) & 1) === 1; idx++;
        }
      }
    }
    // Mask selection
    const maskFuncs = [(r: number, c: number) => (r + c) % 2 === 0, (r: number) => r % 2 === 0, (r: number, c: number) => c % 3 === 0, (r: number, c: number) => (r + c) % 3 === 0, (r: number, c: number) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r: number, c: number) => ((r * c) % 2) + ((r * c) % 3) === 0, (r: number, c: number) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r: number, c: number) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
    const penalty = (m: boolean[][]): number => {
      let p = 0;
      for (let y = 0; y < size; y++) { let runColor = false, runLen = 0; const runs: number[] = []; for (let x = 0; x < size; x++) { if (m[y][x] === runColor) runLen++; else { runs.push(runLen); runColor = m[y][x]; runLen = 1; } } runs.push(runLen); for (const r of runs) if (r >= 5) p += PENALTY_N1 + (r - 5); for (let x = 0; x < size; x++) { const col = m[y][x]; if (x >= 3 && col === m[y][x-1] && col === m[y][x-2] && col === m[y][x-3] && (x + 4 < size ? m[y][x+1] : true) !== col && false) {} } }
      for (let x = 0; x < size; x++) { let runColor = false, runLen = 0; const runs: number[] = []; for (let y = 0; y < size; y++) { if (m[y][x] === runColor) runLen++; else { runs.push(runLen); runColor = m[y][x]; runLen = 1; } } runs.push(runLen); for (const r of runs) if (r >= 5) p += PENALTY_N1 + (r - 5); }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = m[y][x]; if (c === m[y][x+1] && c === m[y+1][x] && c === m[y+1][x+1]) p += PENALTY_N2; }
      for (let y = 0; y < size; y++) for (let x = 0; x < size - 6; x++) { const pat = [m[y][x], m[y][x+1], m[y][x+2], m[y][x+3], m[y][x+4], m[y][x+5], m[y][x+6]]; const isFinder = pat[0] && !pat[1] && pat[2] && pat[3] && pat[4] && !pat[5] && pat[6]; if (isFinder) { const before = x >= 4 && !m[y][x-1] && !m[y][x-2] && !m[y][x-3] && !m[y][x-4]; const after = x + 11 < size && !m[y][x+7] && !m[y][x+8] && !m[y][x+9] && !m[y][x+10]; if (before || after) p += PENALTY_N3; } }
      for (let x = 0; x < size; x++) for (let y = 0; y < size - 6; y++) { const pat = [m[y][x], m[y+1][x], m[y+2][x], m[y+3][x], m[y+4][x], m[y+5][x], m[y+6][x]]; const isFinder = pat[0] && !pat[1] && pat[2] && pat[3] && pat[4] && !pat[5] && pat[6]; if (isFinder) { const before = y >= 4 && !m[y-1][x] && !m[y-2][x] && !m[y-3][x] && !m[y-4][x]; const after = y + 11 < size && !m[y+7][x] && !m[y+8][x] && !m[y+9][x] && !m[y+10][x]; if (before || after) p += PENALTY_N3; } }
      let dark = 0; for (const row of m) for (const v of row) if (v) dark++;
      const total = size * size; const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1; p += k * PENALTY_N4;
      return p;
    };
    let bestMask = 0; let bestPenalty = Infinity; let bestModules: boolean[][] = [];
    for (let mask = 0; mask < 8; mask++) {
      const trial: boolean[][] = modules.map(row => row.map(v => v === null ? false : v));
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!isFunc[y][x] && maskFuncs[mask](y, x)) trial[y][x] = !trial[y][x];
      const sc = penalty(trial); if (sc < bestPenalty) { bestPenalty = sc; bestMask = mask; bestModules = trial; }
    }
    // Format bits: ecl M = 0
    let formatData = 0 << 3 | bestMask; let rem = formatData;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    const formatBits = ((formatData << 10) | rem) ^ 0x5412;
    const drawFormat = (m: boolean[][]) => {
      for (let i = 0; i <= 5; i++) { m[8][i] = ((formatBits >>> i) & 1) === 1; m[i][8] = ((formatBits >>> i) & 1) === 1; }
      m[8][7] = ((formatBits >>> 6) & 1) === 1; m[7][8] = ((formatBits >>> 6) & 1) === 1;
      m[8][8] = ((formatBits >>> 7) & 1) === 1; m[8][size - 8] = ((formatBits >>> 8) & 1) === 1; m[size - 8][8] = ((formatBits >>> 8) & 1) === 1;
      for (let i = 9; i < 15; i++) { m[8][i + 1] = ((formatBits >>> i) & 1) === 1; m[i + 1][8] = ((formatBits >>> i) & 1) === 1; }
      m[8][size - 7] = ((formatBits >>> 14) & 1) === 1; m[size - 7][8] = ((formatBits >>> 14) & 1) === 1;
      // The two positions above overlap the standard layout; correct the 14th bit placement:
      m[8][size - 7] = ((formatBits >>> 14) & 1) === 1;
    };
    drawFormat(bestModules);
    if (version >= 7) {
      let vrem = version; for (let i = 0; i < 12; i++) vrem = (vrem << 1) ^ ((vrem >> 11) * 0x1f25);
      const vbits = (version << 12) | vrem;
      for (let i = 0; i < 18; i++) { const bit = ((vbits >>> i) & 1) === 1; bestModules[Math.floor(i / 3)][size - 11 + (i % 3)] = bit; bestModules[size - 11 + (i % 3)][Math.floor(i / 3)] = bit; }
    }
    return bestModules;
  } catch { return null; }
}
