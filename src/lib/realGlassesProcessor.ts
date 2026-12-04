/**
 * Processes real studio front-facing eyewear photographs (on #FFFFFF white background)
 * into tightly cropped, anti-aliased transparent-background canvases for realistic AR Try-On.
 *
 * Because it auto-crops to the exact outer edges of the physical frame, 100% of the resulting
 * canvas width corresponds directly to the frame's real physical `totalWidthMm`.
 */

const processedCache = new Map<string, HTMLCanvasElement>();

export async function loadRealGlassesOverlay(
  imageUrl: string,
  options?: {
    tintHex?: string;
    tintOpacity?: number;
  }
): Promise<HTMLCanvasElement> {
  const cacheKey = `${imageUrl}|${options?.tintHex ?? "none"}|${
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

  // Step 1: Flood-fill from corners/borders to identify exterior white studio background
  // vs interior lens area (so interior lenses can retain subtle glass reflection/tint).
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

  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const pushIfWhite = (x: number, y: number) => {
    const p = y * srcW + x;
    if (isExterior[p]) return;
    if (isNearWhite(p * 4)) {
      isExterior[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < srcW; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, srcH - 1);
  }
  for (let y = 0; y < srcH; y++) {
    pushIfWhite(0, y);
    pushIfWhite(srcW - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % srcW;
    const y = (p - x) / srcW;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < srcW - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < srcH - 1) pushIfWhite(x, y + 1);
  }

  // Parse optional lens tint hex
  let tintR = 20;
  let tintG = 24;
  let tintB = 29;
  const tintAlpha = Math.max(0, Math.min(0.75, options?.tintOpacity ?? 0));
  if (options?.tintHex && options.tintHex.startsWith("#") && options.tintHex.length === 7) {
    tintR = parseInt(options.tintHex.slice(1, 3), 16);
    tintG = parseInt(options.tintHex.slice(3, 5), 16);
    tintB = parseInt(options.tintHex.slice(5, 7), 16);
  }

  let minX = srcW;
  let minY = srcH;
  let maxX = 0;
  let maxY = 0;

  // Step 2: Apply alpha matting to exterior white & interior clear lens glass
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const p = y * srcW + x;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      if (isExterior[p]) {
        data[idx + 3] = 0;
        continue;
      }

      // Interior lens cavity (bright neutral white inside the frame rims)
      if (lum > 226 && sat < 22) {
        if (tintAlpha > 0.08) {
          data[idx] = tintR;
          data[idx + 1] = tintG;
          data[idx + 2] = tintB;
          data[idx + 3] = Math.round(tintAlpha * 255);
        } else {
          // Ultra-subtle natural clear lens glass reflection
          data[idx] = 245;
          data[idx + 1] = 250;
          data[idx + 2] = 255;
          data[idx + 3] = 22;
        }
      } else if (lum > 205 && sat < 26) {
        // Anti-aliased soft edge feathering around rims
        const edgeAlpha = Math.round(((232 - lum) / 27) * 255);
        data[idx + 3] = Math.max(0, Math.min(255, edgeAlpha));
      } else {
        // Solid real frame material (titanium, acetate, tortoise, gold)
        data[idx + 3] = 255;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  rawCtx.putImageData(imgData, 0, 0);

  // Fallback bounds if image had unusual contrast
  if (minX >= maxX || minY >= maxY) {
    minX = 0;
    minY = 0;
    maxX = srcW - 1;
    maxY = srcH - 1;
  }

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
