// Lightweight QR-code generator (no deps).
// Pure functional implementation of QR-code spec, sized for short payloads
// like a connection token. Good enough for a polished "scan to connect" demo.

type Bit = 0 | 1;

const ALPHANUMERIC_TABLE: Record<string, number> = (() => {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
  const out: Record<string, number> = {};
  for (let i = 0; i < chars.length; i++) out[chars[i]] = i;
  return out;
})();

const ECC_CODEWORDS: Record<number, number> = {
  1: 7,
  2: 10,
  3: 15,
  4: 20,
  5: 26,
  6: 18,
  7: 20,
  8: 24,
  9: 30,
  10: 18,
};

const DATA_CODEWORDS: Record<number, number> = {
  1: 19,
  2: 34,
  3: 55,
  4: 80,
  5: 108,
  6: 136,
  7: 156,
  8: 194,
  9: 232,
  10: 274,
};

// Galois field (GF(256)) tables for Reed-Solomon ECC
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= gfMul(poly[j], 1);
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsCodewords(data: number[], eccLen: number): number[] {
  const gen = rsGenerator(eccLen);
  const buf = data.concat(new Array(eccLen).fill(0));
  for (let i = 0; i < data.length; i++) {
    const factor = buf[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j++) {
      buf[i + j] ^= gfMul(gen[j], factor);
    }
  }
  return buf.slice(data.length);
}

function encodeAlphanumeric(text: string, version: number): Bit[] {
  const data: Bit[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) data.push(((val >> i) & 1) as Bit);
  };
  // Mode indicator 0010 = alphanumeric
  push(0b0010, 4);
  // Character count indicator length is 9 for versions 1..9, 11 for 10..26
  const ccLen = version < 10 ? 9 : 11;
  push(text.length, ccLen);
  for (let i = 0; i < text.length; i += 2) {
    if (i + 1 < text.length) {
      push(ALPHANUMERIC_TABLE[text[i]] * 45 + ALPHANUMERIC_TABLE[text[i + 1]], 11);
    } else {
      push(ALPHANUMERIC_TABLE[text[i]], 6);
    }
  }
  return data;
}

function padToCodewords(bits: Bit[], capacityBytes: number): number[] {
  const capBits = capacityBytes * 8;
  // Terminator (up to 4 zero bits)
  for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);
  // Pad bytes alternating 0xEC, 0x11
  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    codewords.push(b);
  }
  const padPattern = [0xec, 0x11];
  let k = 0;
  while (codewords.length < capacityBytes) {
    codewords.push(padPattern[k++ % 2]);
  }
  return codewords;
}

function pickVersion(textLen: number): number {
  // alphanumeric capacities for L (lowest ECC)... use M instead.
  // Approx M-level capacities for alphanumeric: v1=20, v2=38, v3=61, v4=90, v5=122, v6=154
  const caps = [20, 38, 61, 90, 122, 154, 178, 221, 259, 311];
  for (let i = 0; i < caps.length; i++) {
    if (textLen <= caps[i]) return i + 1;
  }
  return 10;
}

function setupFinderPatterns(matrix: number[][], size: number) {
  const placeFinder = (r: number, c: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        let v = 0;
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) v = 0;
        else if (dr === 0 || dr === 6 || dc === 0 || dc === 6) v = 1;
        else if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) v = 1;
        matrix[rr][cc] = v;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);
}

function setupTimingPatterns(matrix: number[][], size: number) {
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0 ? 1 : 0;
    matrix[i][6] = i % 2 === 0 ? 1 : 0;
  }
}

function isReserved(r: number, c: number, size: number): boolean {
  // Finder patterns + separators
  if (r < 9 && c < 9) return true;
  if (r < 9 && c >= size - 8) return true;
  if (r >= size - 8 && c < 9) return true;
  // Timing patterns
  if (r === 6 || c === 6) return true;
  return false;
}

function placeData(matrix: number[][], size: number, dataBits: Bit[], mask: number) {
  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--; // skip the timing column
    for (let i = 0; i < size; i++) {
      const row = upward ? size - 1 - i : i;
      for (let c = 0; c < 2; c++) {
        const cc = col - c;
        if (isReserved(row, cc, size)) continue;
        let bit: Bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
        // Apply mask 0: (row + col) % 2 == 0
        const masked = applyMask(bit, row, cc, mask);
        matrix[row][cc] = masked;
      }
    }
    upward = !upward;
  }
}

function applyMask(bit: Bit, r: number, c: number, mask: number): Bit {
  let invert = false;
  switch (mask) {
    case 0:
      invert = (r + c) % 2 === 0;
      break;
    case 1:
      invert = r % 2 === 0;
      break;
    case 2:
      invert = c % 3 === 0;
      break;
    case 3:
      invert = (r + c) % 3 === 0;
      break;
    case 4:
      invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      break;
    case 5:
      invert = ((r * c) % 2) + ((r * c) % 3) === 0;
      break;
    case 6:
      invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      break;
    case 7:
      invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      break;
  }
  return (invert ? (bit ^ 1) : bit) as Bit;
}

function placeFormatInfo(matrix: number[][], size: number, mask: number) {
  // Format: ECC level M = 00, mask = mask
  const data = (0b00 << 3) | mask;
  let fmt = data << 10;
  const g = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((fmt >> i) & 1) fmt ^= g << (i - 10);
  }
  fmt = ((data << 10) | fmt) ^ 0b101010000010010;
  const bits: Bit[] = [];
  for (let i = 14; i >= 0; i--) bits.push(((fmt >> i) & 1) as Bit);
  // Place around top-left finder
  for (let i = 0; i <= 5; i++) matrix[8][i] = bits[i];
  matrix[8][7] = bits[6];
  matrix[8][8] = bits[7];
  matrix[7][8] = bits[8];
  for (let i = 9; i < 15; i++) matrix[14 - i][8] = bits[i];
  // Mirror at top-right & bottom-left
  for (let i = 0; i < 8; i++) matrix[size - 1 - i][8] = bits[i];
  for (let i = 8; i < 15; i++) matrix[8][size - 15 + i] = bits[i];
  // Dark module (always 1) at (4*version + 9, 8)
  matrix[size - 8][8] = 1;
}

export function generateQR(text: string): number[][] {
  const upper = text.toUpperCase();
  // Validate: only alphanumeric set
  for (const ch of upper) {
    if (!(ch in ALPHANUMERIC_TABLE)) {
      throw new Error(`QR alphanumeric mode does not support char '${ch}' in '${text}'`);
    }
  }
  const version = pickVersion(upper.length);
  const size = 17 + 4 * version;
  const matrix: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
  setupFinderPatterns(matrix, size);
  setupTimingPatterns(matrix, size);

  const bits = encodeAlphanumeric(upper, version);
  const dataBytes = padToCodewords(bits, DATA_CODEWORDS[version]);
  const ecc = rsCodewords(dataBytes, ECC_CODEWORDS[version]);
  const allBytes = dataBytes.concat(ecc);
  const dataBits: Bit[] = [];
  for (const byte of allBytes) {
    for (let i = 7; i >= 0; i--) dataBits.push(((byte >> i) & 1) as Bit);
  }

  placeData(matrix, size, dataBits, 0);
  placeFormatInfo(matrix, size, 0);
  return matrix;
}

export function randomToken(len = 16): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
