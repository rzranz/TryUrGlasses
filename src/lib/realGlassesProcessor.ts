import type { FrameShape } from "@/data/frames";

/**
 * Processes real front-facing studio eyewear photographs (on #FFFFFF white background)
 * into clean, anti-aliased transparent-background canvases for realistic AR Try-On.
 *
 * Key algorithmic steps:
 * 1. Exterior flood-fill removes the white studio background with smooth edge feathering.
 * 2. Auto-crops tightly to the outer physical frame edges so 100% of width = frame.totalWidthMm.
 * 3. Scanline inner-rim detection isolates the left and right lens interiors and removes
 *    the folded rear temple arms visible behind the lenses in studio packshots, preventing
 *    dark temple bars from colliding with the user's eyes during Virtual Try-On.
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

  // Step 1: Flood-fill from image borders to identify exterior white studio background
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

  let minX = srcW;
  let minY = srcH;
  let maxX = 0;
  let maxY = 0;

  // Step 2: Alpha-matte exterior white and find tight bounding box of the physical frame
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

      if (lum > 226 && sat < 22) {
        // Interior lens pixel (clean glass or optional tint)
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
      } else if (lum > 205 && sat < 26) {
        const edgeAlpha = Math.round(((232 - lum) / 27) * 255);
        data[idx + 3] = Math.max(0, Math.min(255, edgeAlpha));
      } else {
        data[idx + 3] = 255;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  rawCtx.putImageData(imgData, 0, 0);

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
  const outCtx = outCanvas.getContext("2d", { willReadFrequently: true });
  if (!outCtx) return outCanvas;

  outCtx.drawImage(rawCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  // Step 3: Remove rear temple arms visible inside the left & right lens cavities
  // using scanline inner-rim detection so no rear arm ever cuts across the user's eyes.
  const outData = outCtx.getImageData(0, 0, cropW, cropH);
  const px = outData.data;

  // Rim thickness varies by material (slim titanium/aviator vs thicker acetate square/cat-eye)
  const rimThickPx =
    shape === "round" || shape === "aviator"
      ? Math.max(6, Math.round(cropW * 0.022))
      : Math.max(10, Math.round(cropW * 0.044));

  const lensTopY = Math.round(cropH * 0.16);
  const lensBottomY = Math.round(cropH * 0.84);
  const leftMaxScanX = Math.round(cropW * 0.44);
  const rightMinScanX = Math.round(cropW * 0.56);

  const isSolidFramePixel = (x: number, y: number) => {
    const a = px[(y * cropW + x) * 4 + 3];
    return a > 120;
  };

  const replaceWithGlass = (x: number, y: number) => {
    const idx = (y * cropW + x) * 4;
    if (tintAlpha > 0.08) {
      px[idx] = tintR;
      px[idx + 1] = tintG;
      px[idx + 2] = tintB;
      px[idx + 3] = Math.round(tintAlpha * 255);
    } else {
      px[idx] = 244;
      px[idx + 1] = 249;
      px[idx + 2] = 255;
      px[idx + 3] = 18;
    }
  };

  for (let y = lensTopY; y <= lensBottomY; y++) {
    // --- Left Lens Scanline ---
    // Find outer rim left edge (skipping protruding endpiece hinge near x < 6% of width)
    let leftOuter = -1;
    for (let x = Math.round(cropW * 0.055); x < leftMaxScanX; x++) {
      if (isSolidFramePixel(x, y)) {
        leftOuter = x;
        break;
      }
    }
    let leftInner = -1;
    for (let x = leftMaxScanX; x > Math.round(cropW * 0.15); x--) {
      if (isSolidFramePixel(x, y)) {
        leftInner = x;
        break;
      }
    }

    if (leftOuter !== -1 && leftInner !== -1) {
      // Strictly inside the left lens cavity (away from outer rim and inner nasal rim)
      const safeStart = leftOuter + rimThickPx;
      const safeEnd = leftInner - rimThickPx;
      if (safeEnd > safeStart) {
        // Erase rear temple arm pixels strictly inside the outer-to-center lens opening
        for (let x = safeStart; x <= safeEnd; x++) {
          replaceWithGlass(x, y);
        }
      }
    }

    // --- Right Lens Scanline (symmetric) ---
    let rightOuter = -1;
    for (let x = Math.round(cropW * 0.945); x > rightMinScanX; x--) {
      if (isSolidFramePixel(x, y)) {
        rightOuter = x;
        break;
      }
    }
    let rightInner = -1;
    for (let x = rightMinScanX; x < Math.round(cropW * 0.85); x++) {
      if (isSolidFramePixel(x, y)) {
        rightInner = x;
        break;
      }
    }

    if (rightOuter !== -1 && rightInner !== -1) {
      const safeStart = rightInner + rimThickPx;
      const safeEnd = rightOuter - rimThickPx;
      if (safeEnd > safeStart) {
        for (let x = safeStart; x <= safeEnd; x++) {
          replaceWithGlass(x, y);
        }
      }
    }
  }

  outCtx.putImageData(outData, 0, 0);

  processedCache.set(cacheKey, outCanvas);
  return outCanvas;
}
