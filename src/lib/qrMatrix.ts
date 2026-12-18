/**
 * Deterministic 21x21 2D matrix generator for Material Batch Passports.
 * Renders crisp finder patterns, timing patterns, and hash-seeded data modules.
 */
export function buildQrMatrix(payload: string, size = 21): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const placeFinder = (rowOffset: number, colOffset: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const rr = rowOffset + r;
        const cc = colOffset + c;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = isBorder || isCenter;
        reserved[rr][cc] = true;
      }
    }
    // Quiet separator around finder
    for (let i = -1; i <= 7; i++) {
      const coords = [
        [rowOffset - 1, colOffset + i],
        [rowOffset + 7, colOffset + i],
        [rowOffset + i, colOffset - 1],
        [rowOffset + i, colOffset + 7],
      ];
      for (const [rr, cc] of coords) {
        if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
          reserved[rr][cc] = true;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    reserved[6][i] = true;
    grid[i][6] = i % 2 === 0;
    reserved[i][6] = true;
  }

  // Deterministic bit stream from payload
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let bitIndex = 0;
  for (let r = size - 1; r >= 0; r--) {
    for (let c = size - 1; c >= 0; c--) {
      if (reserved[r][c]) continue;
      const charCode = payload.charCodeAt(bitIndex % Math.max(1, payload.length)) || 0;
      const mixed = (hash ^ (charCode * (bitIndex + 1)) ^ (r * 31 + c * 17)) >>> 0;
      grid[r][c] = (mixed & 1) === 1;
      bitIndex++;
    }
  }

  return grid;
}
