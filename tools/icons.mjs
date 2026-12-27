// Clean emerald geometric car & document emblem for IE Car Import VRT & NOx.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedBox(nx, ny, cx, cy, hw, hh, r) {
  const dx = Math.max(0, Math.abs(nx - cx) - (hw - r));
  const dy = Math.max(0, Math.abs(ny - cy) - (hh - r));
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      // Minimalist front-facing car silhouette + Irish registration plate bar
      const roof = inRoundedBox(nx, ny, 0.5, 0.38, 0.22, 0.12, 0.06);
      const cabinCut = inRoundedBox(nx, ny, 0.5, 0.39, 0.16, 0.075, 0.03);
      const body = inRoundedBox(nx, ny, 0.5, 0.53, 0.31, 0.11, 0.045);
      const wheelL = inRoundedBox(nx, ny, 0.29, 0.66, 0.06, 0.065, 0.025);
      const wheelR = inRoundedBox(nx, ny, 0.71, 0.66, 0.06, 0.065, 0.025);
      const plate = inRoundedBox(nx, ny, 0.5, 0.545, 0.12, 0.032, 0.012);
      const lightL = (nx - 0.27) * (nx - 0.27) + (ny - 0.525) * (ny - 0.525) <= 0.036 * 0.036;
      const lightR = (nx - 0.73) * (nx - 0.73) + (ny - 0.525) * (ny - 0.525) <= 0.036 * 0.036;
      const frame = inRoundedBox(nx, ny, 0.5, 0.5, 0.42, 0.42, 0.09) && !inRoundedBox(nx, ny, 0.5, 0.5, 0.385, 0.385, 0.07);

      const isCar = ((roof && !cabinCut) || body || wheelL || wheelR) && !plate && !lightL && !lightR;
      const ink = isCar || frame;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
