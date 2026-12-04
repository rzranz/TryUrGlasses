import type { FrameShape } from "@/data/frames";

/**
 * Processes real front-facing studio eyewear photographs (on #FFFFFF white background)
 * into clean, anti-aliased transparent-background canvases for realistic AR Try-On.
 *
 * Key algorithmic steps:
 * 1. Exterior flood-fill removes the white studio background with smooth edge feathering.
 * 2. Multi-source BFS computes each pixel's exact distance to the exterior (`distToExterior`).
 *    - Every solid pixel within `rimMaxThickness` of the exterior is part of the FRONT RIM
 *      (left rim, right rim, top, bottom, bridge, hinges, nosepads) and is 100% PRESERVED.
 *    - Solid pixels deeper than `rimMaxThickness` inside the lens cavities are strictly the
 *      folded REAR TEMPLE ARMS behind the lenses, which are cleanly replaced with lens glass.
 * 3. Auto-crops tightly to the outer physical frame edges so 100% of width = frame.totalWidthMm.
 */

const processedCache = new Map<string, HTMLCanvasElement>();

export async function loadRealGlassesOverlay(
  imageUrl: string,
  shape: FrameShape,
  options?: {
    tintHex?: string;
    tintOpacity?: number;
  }
): Promise<HTMLCanvasElement> {
  const cacheKey = `${imageUrl}|${shape}|${options?.tintHex ?? "none"}|${
    options?.tintOpacity ?? 0
  }`;
  const cached = processedCache.get(cacheKey);
  if (cached) return cached;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = (err) => reject(err);
    el.src = imageUrl;
  });

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const rawCanvas = document.createElement("canvas");
  rawCanvas.width = srcW;
  rawCanvas.height = srcH;
  const rawCtx = rawCanvas.getContext("2d", { willReadFrequently: true });
  if (!rawCtx) return rawCanvas;

  rawCtx.drawImage(img, 0, 0, srcW, srcH);
  const imgData = rawCtx.getImageData(0, 0, srcW, srcH);
  const data = imgData.data;

  const totalPixels = srcW * srcH;
  const isExterior = new Uint8Array(totalPixels);
  const isNearWhite = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxDiff = Math.max(
      Math.abs(r - g),
      Math.abs(g - b),
      Math.abs(r - b)
    );
    return lum > 224 && maxDiff < 24;
  };

  // Step 1: Flood-fill from borders to find exterior white background
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const pushExterior = (x: number, y: number) => {
    const p = y * srcW + x;
    if (isExterior[p]) return;
    if (isNearWhite(p * 4)) {
      isExterior[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < srcW; x++) {
    pushExterior(x, 0);
    pushExterior(x, srcH - 1);
  }
  for (let y = 0; y < srcH; y++) {
    pushExterior(0, y);
    pushExterior(srcW - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % srcW;
    const y = (p - x) / srcW;
    if (x > 0) pushExterior(x - 1, y);
    if (x < srcW - 1) pushExterior(x + 1, y);
    if (y > 0) pushExterior(x, y - 1);
    if (y < srcH - 1) pushExterior(x, y + 1);
  }

  // First pass: find bounding box of non-exterior pixels so rim thickness scales proportionally
  let minX = srcW;
  let minY = srcH;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const p = y * srcW + x;
      if (!isExterior[p] && !isNearWhite(p * 4)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (minX >= maxX || minY >= maxY) {
    minX = 0;
    minY = 0;
    maxX = srcW - 1;
    maxY = srcH - 1;
  }
  const framePixelWidth = maxX - minX + 1;

  // Step 2: Multi-source BFS distance transform from exterior into the frame
  // Front rims (left, right, top, bottom, bridge, hinges, nosepads) ALL touch the exterior,
  // so their distance to exterior is <= rimMaxThickness.
  // Rear temple arms hanging inside the lenses have distance > rimMaxThickness.
  const rimMaxThickness =
    shape === "round" || shape === "aviator"
      ? Math.max(10, Math.round(framePixelWidth * 0.032))
      : Math.max(18, Math.round(framePixelWidth * 0.062));

  const dist = new Uint16Array(totalPixels);
  dist.fill(65535);
  let dHead = 0;
  let dTail = 0;

  // Seed BFS with all exterior boundary pixels adjacent to non-exterior pixels
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const p = y * srcW + x;
      if (!isExterior[p]) continue;
      if (
        (x > 0 && !isExterior[p - 1]) ||
        (x < srcW - 1 && !isExterior[p + 1]) ||
        (y > 0 && !isExterior[p - srcW]) ||
        (y < srcH - 1 && !isExterior[p + srcW])
      ) {
        dist[p] = 0;
        queue[dTail++] = p;
      }
    }
  }

  while (dHead < dTail) {
    const p = queue[dHead++];
    const nextD = dist[p] + 1;
    if (nextD > rimMaxThickness + 2) continue;

    const x = p % srcW;
    const y = (p - x) / srcW;

    const visit = (np: number) => {
      if (isExterior[np]) return;
      if (dist[np] > nextD) {
        dist[np] = nextD;
        queue[dTail++] = np;
      }
    };

    if (x > 0) visit(p - 1);
    if (x < srcW - 1) visit(p + 1);
    if (y > 0) visit(p - srcW);
    if (y < srcH - 1) visit(p + srcW);
  }

  // Parse optional lens tint hex
  let tintR = 20;
  let tintG = 24;
  let tintB = 29;
  const tintAlpha = Math.max(0, Math.min(0.72, options?.tintOpacity ?? 0));
  if (
    options?.tintHex &&
    options.tintHex.startsWith("#") &&
    options.tintHex.length === 7
  ) {
    tintR = parseInt(options.tintHex.slice(1, 3), 16);
    tintG = parseInt(options.tintHex.slice(3, 5), 16);
    tintB = parseInt(options.tintHex.slice(5, 7), 16);
  }

  const writeLensGlass = (idx: number) => {
    if (tintAlpha > 0.08) {
      data[idx] = tintR;
      data[idx + 1] = tintG;
      data[idx + 2] = tintB;
      data[idx + 3] = Math.round(tintAlpha * 255);
    } else {
      data[idx] = 244;
      data[idx + 1] = 249;
      data[idx + 2] = 255;
      data[idx + 3] = 18;
    }
  };

  // Step 3: Final alpha-matting pass
  // Preserve 100% of front rims (dist <= rimMaxThickness), remove deep interior rear temple arms
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const p = y * srcW + x;
      const idx = p * 4;

      if (isExterior[p]) {
        data[idx + 3] = 0;
        continue;
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      // Deep inside the lens cavity (farther from exterior than front rim thickness):
      // Replace any rear temple arm or interior white with clean optical lens glass
      if (dist[p] > rimMaxThickness) {
        writeLensGlass(idx);
        continue;
      }

      // Within front rim band: preserve solid rim pixels, turn pure white lens edge to glass
      if (lum > 226 && sat < 22) {
        writeLensGlass(idx);
      } else if (lum > 205 && sat < 26) {
        const edgeAlpha = Math.round(((232 - lum) / 27) * 255);
        data[idx + 3] = Math.max(0, Math.min(255, edgeAlpha));
      } else {
        data[idx + 3] = 255;
      }
    }
  }

  rawCtx.putImageData(imgData, 0, 0);

  const pad = 4;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(srcW - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(srcH - cropY, maxY - minY + 1 + pad * 2);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext("2d");
  if (outCtx) {
    outCtx.drawImage(rawCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  }

  processedCache.set(cacheKey, outCanvas);
  return outCanvas;
}
