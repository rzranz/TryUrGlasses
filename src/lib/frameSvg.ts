import type { FrameShape, LensTypeId } from "@/data/frames";
import { LENS_OPTIONS } from "@/data/frames";

interface FrameSvgOptions {
  shape: FrameShape;
  frameHex: string;
  accentHex?: string;
  lensType?: LensTypeId;
  outdoorMode?: boolean;
  materialType?: "matte" | "glossy" | "metallic" | "crystal";
}

/**
 * Generates a precision front-facing SVG of any frame shape.
 * Nose bridge center is strictly anchored at (x = 50% = 250, y = 44% = 88)
 * inside a 500x200 viewBox for exact MediaPipe Face Landmarker #168 alignment.
 */
export function generateFrameSvgMarkup({
  shape,
  frameHex,
  accentHex = "#656565",
  lensType = "standar",
  outdoorMode = false,
  materialType = "matte",
}: FrameSvgOptions): string {
  const lens = LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const lensFill = outdoorMode ? lens.outdoorTintColor : lens.tintColor;
  const lensOpacity = outdoorMode ? lens.outdoorTintOpacity : lens.tintOpacity;
  const strokeOpacity = materialType === "crystal" ? 0.72 : 1;

  let leftLensPath = "";
  let rightLensPath = "";
  let extraMarkup = "";
  let strokeWidth = 10;

  switch (shape) {
    case "round": {
      strokeWidth = 7.5;
      leftLensPath = "M 145,42 A 56,56 0 1,0 145,154 A 56,56 0 1,0 145,42 Z";
      rightLensPath = "M 355,42 A 56,56 0 1,0 355,154 A 56,56 0 1,0 355,42 Z";
      extraMarkup = `
        <path d="M 201,88 Q 250,68 299,88" fill="none" stroke="${frameHex}" stroke-width="6.5" stroke-linecap="round"/>
      `;
      break;
    }
    case "square": {
      strokeWidth = 12;
      leftLensPath =
        "M 84,48 Q 84,38 96,38 L 194,38 Q 208,38 208,52 L 204,132 Q 202,152 182,152 L 104,152 Q 86,152 84,134 Z";
      rightLensPath =
        "M 416,48 Q 416,38 404,38 L 306,38 Q 292,38 292,52 L 296,132 Q 298,152 318,152 L 396,152 Q 414,152 416,134 Z";
      extraMarkup = `
        <path d="M 206,72 Q 250,58 294,72" fill="none" stroke="${frameHex}" stroke-width="11" stroke-linecap="round"/>
      `;
      break;
    }
    case "cat-eye": {
      strokeWidth = 11;
      leftLensPath =
        "M 66,44 Q 112,34 196,52 Q 210,56 208,82 Q 204,148 152,150 Q 92,150 76,92 Q 68,62 66,44 Z";
      rightLensPath =
        "M 434,44 Q 388,34 304,52 Q 290,56 292,82 Q 296,148 348,150 Q 408,150 424,92 Q 432,62 434,44 Z";
      extraMarkup = `
        <path d="M 206,78 Q 250,64 294,78" fill="none" stroke="${frameHex}" stroke-width="9.5" stroke-linecap="round"/>
        <circle cx="78" cy="52" r="3" fill="${accentHex}"/>
        <circle cx="422" cy="52" r="3" fill="${accentHex}"/>
      `;
      break;
    }
    case "aviator": {
      strokeWidth = 6.5;
      leftLensPath =
        "M 84,54 Q 145,42 206,56 Q 214,88 202,126 Q 186,162 142,160 Q 94,156 80,104 Q 76,72 84,54 Z";
      rightLensPath =
        "M 416,54 Q 355,42 294,56 Q 286,88 298,126 Q 314,162 358,160 Q 406,156 420,104 Q 424,72 416,54 Z";
      extraMarkup = `
        <path d="M 196,54 L 304,54" fill="none" stroke="${frameHex}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M 206,78 Q 250,66 294,78" fill="none" stroke="${frameHex}" stroke-width="5" stroke-linecap="round"/>
      `;
      break;
    }
    case "geometric": {
      strokeWidth = 7;
      leftLensPath =
        "M 110,44 L 184,44 L 210,82 L 194,142 L 116,148 L 82,102 Z";
      rightLensPath =
        "M 390,44 L 316,44 L 290,82 L 306,142 L 384,148 L 418,102 Z";
      extraMarkup = `
        <path d="M 206,82 Q 250,68 294,82" fill="none" stroke="${frameHex}" stroke-width="6.5" stroke-linecap="round"/>
      `;
      break;
    }
    case "clip-on": {
      strokeWidth = 11;
      leftLensPath =
        "M 82,48 Q 82,38 96,38 L 196,38 Q 208,38 208,52 L 204,134 Q 202,150 182,150 L 102,150 Q 84,150 82,132 Z";
      rightLensPath =
        "M 418,48 Q 418,38 404,38 L 304,38 Q 292,38 292,52 L 296,134 Q 298,150 318,150 L 398,150 Q 416,150 418,132 Z";
      extraMarkup = `
        <path d="M 204,70 Q 250,58 296,70" fill="none" stroke="${frameHex}" stroke-width="10" stroke-linecap="round"/>
        <rect x="234" y="54" width="32" height="10" rx="2" fill="${accentHex}"/>
        <circle cx="88" cy="52" r="4" fill="${accentHex}"/>
        <circle cx="412" cy="52" r="4" fill="${accentHex}"/>
      `;
      break;
    }
    case "browline": {
      strokeWidth = 5;
      leftLensPath =
        "M 86,52 L 204,52 Q 208,98 198,136 Q 186,154 146,154 Q 102,154 90,132 Q 82,94 86,52 Z";
      rightLensPath =
        "M 414,52 L 296,52 Q 292,98 302,136 Q 314,154 354,154 Q 398,154 410,132 Q 418,94 414,52 Z";
      extraMarkup = `
        <path d="M 78,56 Q 144,34 209,54" fill="none" stroke="${frameHex}" stroke-width="15" stroke-linecap="round"/>
        <path d="M 422,56 Q 356,34 291,54" fill="none" stroke="${frameHex}" stroke-width="15" stroke-linecap="round"/>
        <path d="M 206,74 Q 250,62 294,74" fill="none" stroke="${accentHex}" stroke-width="6" stroke-linecap="round"/>
      `;
      break;
    }
    case "oval": {
      strokeWidth = 9.5;
      leftLensPath = "M 146,48 A 62,48 0 1,0 146,144 A 62,48 0 1,0 146,48 Z";
      rightLensPath = "M 354,48 A 62,48 0 1,0 354,144 A 62,48 0 1,0 354,48 Z";
      extraMarkup = `
        <path d="M 206,84 Q 250,68 294,84" fill="none" stroke="${frameHex}" stroke-width="8.5" stroke-linecap="round"/>
      `;
      break;
    }
  }

  const rimStrokeColor = shape === "browline" ? accentHex : frameHex;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 200" width="500" height="200">
    <defs>
      <linearGradient id="lensGlare" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
        <stop offset="32%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="68%" stop-color="${lensFill}" stop-opacity="${lensOpacity}"/>
        <stop offset="100%" stop-color="${lensFill}" stop-opacity="${Math.min(0.85, lensOpacity + 0.12)}"/>
      </linearGradient>
    </defs>

    <!-- Temple End Pieces -->
    <path d="M 46,72 L 84,72" stroke="${frameHex}" stroke-width="9" stroke-linecap="round" opacity="${strokeOpacity}"/>
    <path d="M 416,72 L 454,72" stroke="${frameHex}" stroke-width="9" stroke-linecap="round" opacity="${strokeOpacity}"/>

    <!-- Nose Pads (subtle clinical detail) -->
    <ellipse cx="218" cy="100" rx="5" ry="10" fill="#d5d6d7" opacity="0.65" transform="rotate(-12 218 100)"/>
    <ellipse cx="282" cy="100" rx="5" ry="10" fill="#d5d6d7" opacity="0.65" transform="rotate(12 282 100)"/>

    <!-- Left & Right Lenses -->
    <path d="${leftLensPath}" fill="${lensFill}" fill-opacity="${lensOpacity}"/>
    <path d="${rightLensPath}" fill="${lensFill}" fill-opacity="${lensOpacity}"/>

    <!-- Lens Specular Reflection -->
    <path d="${leftLensPath}" fill="url(#lensGlare)"/>
    <path d="${rightLensPath}" fill="url(#lensGlare)"/>

    <!-- Left & Right Rims -->
    <path d="${leftLensPath}" fill="none" stroke="${rimStrokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round" opacity="${strokeOpacity}"/>
    <path d="${rightLensPath}" fill="none" stroke="${rimStrokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round" opacity="${strokeOpacity}"/>

    <!-- Bridge & Shape Details -->
    <g opacity="${strokeOpacity}">
      ${extraMarkup}
    </g>

    <!-- Hinge Rivets -->
    <rect x="64" y="69" width="10" height="5" rx="1" fill="${accentHex}"/>
    <rect x="426" y="69" width="10" height="5" rx="1" fill="${accentHex}"/>
  </svg>`;
}

export function frameSvgToDataUrl(options: FrameSvgOptions): string {
  const svg = generateFrameSvgMarkup(options);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
