/* ============================================================
   passGenerator.js – Navratri Garba VIP Pass Canvas Engine
   Generates a high-res (1120x516) authentic Navratri Pass /
   VIP Raas Ticket matching the official navratri.fun ticket styling
   ============================================================ */

import { loadAdobeExpressQRImage } from './qrAsset';

// Primary website font family: 'Anek Gujarati' (Self-hosted variable webfont with Gujarati & Latin support)
export const PASS_FONT_FAMILY = '"Anek Gujarati", sans-serif';
const NAVRATRI_FUN_QR = [
  "1111111000101000101111111",
  "1000001010100111001000001",
  "1011101000001000101011101",
  "1011101011101110001011101",
  "1011101001000010001011101",
  "1000001011011011101000001",
  "1111111010101010101111111",
  "0000000001110011000000000",
  "1111101111010110010101010",
  "1010010010101100100100010",
  "1000001100100111001011011",
  "1000010110001000011110001",
  "1110001011101101111010111",
  "1000000110000100110101010",
  "1011011110111111011111011",
  "1001100110010011100110001",
  "1001011010110001111110100",
  "0000000011101100100011000",
  "1111111010100110101010111",
  "1000001001001100100011011",
  "1011101010101011111110111",
  "1011101010100000011011111",
  "1011101011011001010001101",
  "1000001010110011101111001",
  "1111111010010000000111111"
];

/**
 * Reliable image loader with crossOrigin and cache-buster fallback
 */
function loadImage(src) {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      const retryImg = new Image();
      retryImg.crossOrigin = 'anonymous';
      retryImg.onload = () => resolve(retryImg);
      retryImg.onerror = () => resolve(null);
      retryImg.src = src.includes('?') ? `${src}&_cb=${Date.now()}` : `${src}?_cb=${Date.now()}`;
    };
    img.src = src;
  });
}

/**
 * Draws rounded rectangle path
 */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draws ticket path with top and bottom semicircular tear notches (Horizontal Desktop)
 */
function drawTicketShape(ctx, x, y, width, height, radius, notchX, notchRadius = 20) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(notchX - notchRadius, y);
  ctx.arc(notchX, y, notchRadius, Math.PI, 0, true);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);

  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);

  ctx.lineTo(notchX + notchRadius, y + height);
  ctx.arc(notchX, y + height, notchRadius, 0, Math.PI, true);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);

  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draws ticket path with left and right semicircular tear notches (Vertical Mobile)
 */
function drawVerticalTicketShape(ctx, x, y, width, height, radius, notchY, notchRadius = 18) {
  ctx.beginPath();
  // Top edge
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);

  // Right edge down to notch
  ctx.lineTo(x + width, notchY - notchRadius);
  ctx.arc(x + width, notchY, notchRadius, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);

  // Bottom edge
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);

  // Left edge up to notch
  ctx.lineTo(x, notchY + notchRadius);
  ctx.arc(x, notchY, notchRadius, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draws Calendar Grid Icon (Col 1)
 */
function drawCalendarGridIcon(ctx, x, y, size = 16, color = '#ff9800') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  const w = size;
  const h = size - 1;

  // Calendar Box
  ctx.beginPath();
  ctx.strokeRect(-w / 2, -h / 2, w, h);

  // Top hanger loops
  ctx.beginPath();
  ctx.moveTo(-w / 4, -h / 2);
  ctx.lineTo(-w / 4, -h / 2 - 2.5);
  ctx.moveTo(w / 4, -h / 2);
  ctx.lineTo(w / 4, -h / 2 - 2.5);
  ctx.stroke();

  // Top header line
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 4);
  ctx.lineTo(w / 2, -h / 2 + 4);
  ctx.stroke();

  // Grid dots
  ctx.fillStyle = color;
  const dotR = 0.9;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.beginPath();
      ctx.arc(-w / 4 + col * (w / 4), -h / 2 + 7.5 + row * 3.5, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws Custom Venue Location Pin Icon (Col 2)
 */
function drawVenuePinIcon(ctx, x, y, size = 16, color = '#ff9800') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const s = size / 16;
  // Pin droplet head
  ctx.beginPath();
  ctx.moveTo(0, 7.5 * s);
  ctx.bezierCurveTo(-5.5 * s, 1.5 * s, -6 * s, -2 * s, -6 * s, -4.5 * s);
  ctx.arc(0, -4.5 * s, 6 * s, Math.PI, 0, false);
  ctx.bezierCurveTo(6 * s, -2 * s, 5.5 * s, 1.5 * s, 0, 7.5 * s);
  ctx.closePath();
  ctx.stroke();

  // Center Dot
  ctx.beginPath();
  ctx.arc(0, -4.5 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Clock Grid Icon (Col 3)
 */
function drawClockGridIcon(ctx, x, y, size = 16, color = '#ff9800') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  const r = size / 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Hands at 3:00 / 12:00
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -r * 0.55);
  ctx.moveTo(0, 0);
  ctx.lineTo(r * 0.5, 0);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Double 5-Point Star Grid Icon (Col 4)
 */
function drawStarGridIcon(ctx, x, y, size = 16, color = '#ff9800') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;

  const draw5PointStar = (r) => {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerAngle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const sx = Math.cos(outerAngle) * r;
      const sy = Math.sin(outerAngle) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.stroke();
  };

  draw5PointStar(size / 2);
  ctx.lineWidth = 1;
  draw5PointStar(size / 3.8);

  ctx.restore();
}

/**
 * Draws Solid Filled 5-Point Star Icon (Access Tier Row)
 */
function drawFilledStarIcon(ctx, x, y, size = 18, color = '#ff9800') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  const r = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.cos(outerAngle) * r;
    const sy = Math.sin(outerAngle) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws Vintage Album Frame Corner Flourish Brackets
 */
function drawArtCornerFlourishes(ctx, x, y, size, color = 'rgba(248, 199, 115, 0.65)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  const len = 10;
  const offset = -4;

  // Top-Left
  ctx.beginPath();
  ctx.moveTo(x + offset, y + offset + len);
  ctx.lineTo(x + offset, y + offset);
  ctx.lineTo(x + offset + len, y + offset);
  ctx.stroke();

  // Top-Right
  ctx.beginPath();
  ctx.moveTo(x + size - offset - len, y + offset);
  ctx.lineTo(x + size - offset, y + offset);
  ctx.lineTo(x + size - offset, y + offset + len);
  ctx.stroke();

  // Bottom-Left
  ctx.beginPath();
  ctx.moveTo(x + offset, y + size - offset - len);
  ctx.lineTo(x + offset, y + size - offset);
  ctx.lineTo(x + offset + len, y + size - offset);
  ctx.stroke();

  // Bottom-Right
  ctx.beginPath();
  ctx.moveTo(x + size - offset - len, y + size - offset);
  ctx.lineTo(x + size - offset, y + size - offset);
  ctx.lineTo(x + size - offset, y + size - offset - len);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Custom Vector Singer / Studio Mic Icon (Refined Light Weight)
 */
function drawSingerIcon(ctx, x, y, size = 14, color = '#f8c773') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = size / 16;
  // Capsule body
  roundRect(ctx, -3.2 * s, -7.5 * s, 6.4 * s, 9.5 * s, 3.2 * s);
  ctx.stroke();

  // Mesh horizontal divider
  ctx.beginPath();
  ctx.moveTo(-2.8 * s, -3 * s);
  ctx.lineTo(2.8 * s, -3 * s);
  ctx.stroke();

  // U-shaped Cradle
  ctx.beginPath();
  ctx.arc(0, -2 * s, 5.2 * s, 0, Math.PI, false);
  ctx.stroke();

  // Stem & Base
  ctx.beginPath();
  ctx.moveTo(0, 3.2 * s);
  ctx.lineTo(0, 7.2 * s);
  ctx.moveTo(-3.8 * s, 7.2 * s);
  ctx.lineTo(3.8 * s, 7.2 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Sparkle / Star Icon (Footer - vertically centered at y=0)
 */
function drawFooterSparkleIcon(ctx, x, y, size = 12, color = '#f8c773') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const r = size / 2;
  const inR = r * 0.32;

  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const d = i % 2 === 0 ? r : inR;
    const px = Math.cos(angle) * d;
    const py = Math.sin(angle) * d;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Music / Percussion Rhythm Note Icon (Footer - vertically centered at y=0)
 */
function drawFooterMusicIcon(ctx, x, y, size = 12, color = '#f8c773') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = size / 14;

  // Left Note Head
  ctx.beginPath();
  ctx.ellipse(-3.6 * s, 3.4 * s, 2.2 * s, 1.6 * s, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // Right Note Head
  ctx.beginPath();
  ctx.ellipse(3.6 * s, 1.2 * s, 2.2 * s, 1.6 * s, -0.32, 0, Math.PI * 2);
  ctx.fill();

  // Left Stem
  ctx.beginPath();
  ctx.moveTo(-1.6 * s, 3.0 * s);
  ctx.lineTo(-1.6 * s, -4.8 * s);

  // Right Stem
  ctx.moveTo(5.6 * s, 0.8 * s);
  ctx.lineTo(5.6 * s, -7.0 * s);

  // Top Connecting Beam
  ctx.moveTo(-1.6 * s, -4.8 * s);
  ctx.lineTo(5.6 * s, -7.0 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws VIP Ticket Icon (Footer - vertically centered at y=0)
 */
function drawFooterTicketIcon(ctx, x, y, size = 13, color = '#f8c773') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const w = size;
  const h = size * 0.72; // ~9.4px
  const hw = w / 2;
  const hh = h / 2;
  const notchR = 1.6;

  // Ticket outer path with notches
  ctx.beginPath();
  ctx.moveTo(-hw + 1.8, -hh);
  ctx.lineTo(hw - 1.8, -hh);
  ctx.quadraticCurveTo(hw, -hh, hw, -hh + 1.8);
  ctx.lineTo(hw, -notchR);
  ctx.arc(hw, 0, notchR, -Math.PI / 2, Math.PI / 2, true); // inward notch right
  ctx.lineTo(hw, hh - 1.8);
  ctx.quadraticCurveTo(hw, hh, hw - 1.8, hh);
  ctx.lineTo(-hw + 1.8, hh);
  ctx.quadraticCurveTo(-hw, hh, -hw, hh - 1.8);
  ctx.lineTo(-hw, notchR);
  ctx.arc(-hw, 0, notchR, Math.PI / 2, -Math.PI / 2, true); // inward notch left
  ctx.lineTo(-hw, -hh + 1.8);
  ctx.quadraticCurveTo(-hw, -hh, -hw + 1.8, -hh);
  ctx.closePath();
  ctx.stroke();

  // Vertical perforated ticket line
  ctx.setLineDash([1.1, 1.1]);
  ctx.beginPath();
  ctx.moveTo(0, -hh + 1.2);
  ctx.lineTo(0, hh - 1.2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Fallback Procedural Garba Dancers Silhouette
 */
function drawGarbaSilhouettes(ctx, startX, endX, baseY) {
  ctx.save();
  ctx.fillStyle = 'rgba(170, 45, 135, 0.16)';

  const count = Math.floor((endX - startX) / 80);
  for (let i = 0; i < count; i++) {
    const gx = startX + i * 80 + 20;
    const isFemale = i % 2 === 0;

    ctx.save();
    ctx.translate(gx, baseY);

    if (isFemale) {
      ctx.beginPath();
      ctx.arc(0, -42, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-4, -36);
      ctx.lineTo(4, -36);
      ctx.lineTo(2, -24);
      ctx.lineTo(-2, -24);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-2, -24);
      ctx.lineTo(2, -24);
      ctx.lineTo(16, 0);
      ctx.lineTo(-16, 0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-4, -32);
      ctx.lineTo(-16, -46);
      ctx.moveTo(4, -32);
      ctx.lineTo(14, -48);
      ctx.strokeStyle = 'rgba(170, 45, 135, 0.22)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -44, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-5, -37);
      ctx.lineTo(5, -37);
      ctx.lineTo(12, -20);
      ctx.lineTo(-12, -20);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-8, -20);
      ctx.lineTo(-4, 0);
      ctx.lineTo(0, -14);
      ctx.lineTo(4, 0);
      ctx.lineTo(8, -20);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-4, -32);
      ctx.lineTo(12, -44);
      ctx.moveTo(4, -32);
      ctx.lineTo(-12, -46);
      ctx.strokeStyle = 'rgba(170, 45, 135, 0.22)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws the Verified Navratri Pass 2026 Rubber Stamp
 */
function drawVerifiedStamp(ctx, cx, cy, radius = 64) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.16); // -9.2 degree realistic stamp slant

  const s = radius / 64; // Scale factor relative to base 64px radius

  // Stamp Linear / Radial Gradient (Gold-Orange to Crimson-Pink)
  const stampGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  stampGrad.addColorStop(0, '#ffca28');
  stampGrad.addColorStop(0.35, '#ff7043');
  stampGrad.addColorStop(0.75, '#ff1744');
  stampGrad.addColorStop(1, '#e91e63');

  // Outer Segmented / Dashed Ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.setLineDash([6.5 * s, 4 * s]);
  ctx.strokeStyle = stampGrad;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Middle Solid Ring
  ctx.beginPath();
  ctx.arc(0, 0, radius - 7.5 * s, 0, Math.PI * 2);
  ctx.setLineDash([]);
  ctx.strokeStyle = stampGrad;
  ctx.lineWidth = 1.4 * s;
  ctx.stroke();

  // Inner Delicate Ring
  ctx.beginPath();
  ctx.arc(0, 0, radius - 11.5 * s, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 112, 67, 0.42)';
  ctx.lineWidth = 0.9 * s;
  ctx.stroke();

  // 5 Arched Stars at Top
  const starAngles = [-0.58, -0.29, 0, 0.29, 0.58]; // ~ -33° to +33°
  const starArcR = 34 * s;

  starAngles.forEach((ang, idx) => {
    ctx.save();
    const sx = Math.sin(ang) * starArcR;
    const sy = -Math.cos(ang) * starArcR + 6 * s;
    ctx.translate(sx, sy);

    const sSize = (idx === 2 ? 9.5 : 8) * s;
    ctx.fillStyle = '#ff2a6d';
    ctx.font = `bold ${sSize}px ${PASS_FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, 0);
    ctx.restore();
  });

  // Main VERIFIED text in vivid coral-red
  ctx.fillStyle = '#ff4255';
  ctx.font = `800 ${14 * s}px ${PASS_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = `${1.4 * s}px`;
  ctx.fillText('VERIFIED', 0, 0);

  // NAVRATRI PASS in warm golden amber
  ctx.fillStyle = '#ffb300';
  ctx.font = `800 ${11.5 * s}px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = `${0.8 * s}px`;
  ctx.fillText('NAVRATRI PASS', 0, 17 * s);

  // Bottom Year: ✦ 2026 ✦
  ctx.fillStyle = '#ffca28';
  ctx.font = `700 ${10.5 * s}px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = `${0.6 * s}px`;
  ctx.fillText('✦ 2026 ✦', 0, 33 * s);

  ctx.restore();
}

/**
 * Procedural Symmetrical Barcode generator (Pixel-perfect centered)
 */
function drawBarcode(ctx, x, y, width, height, color = '#fce074') {
  ctx.save();
  ctx.fillStyle = color;
  // Symmetrical barcode pattern (odd number of items, starts and ends with drawn solid bar)
  const bars = [3, 1.5, 1, 1.5, 3, 1.5, 1, 1.5, 2, 1, 1, 2, 4, 1.5, 2, 1, 3, 1.5, 1, 1.5, 2, 1, 4, 1.5, 1, 1.5, 3, 1.5, 1, 1.5, 2, 1, 1, 2, 3, 1.5, 1, 1.5, 3];
  const totalWeight = bars.reduce((a, b) => a + b, 0);
  const unit = width / totalWeight;

  let curX = x;
  bars.forEach((b, i) => {
    const barWidth = b * unit;
    if (i % 2 === 0) {
      ctx.fillRect(Math.round(curX), y, Math.ceil(barWidth), height);
    }
    curX += barWidth;
  });
  ctx.restore();
}

/**
 * Draws the Adobe Express Custom SVG QR Code onto the festival pass
 */
function drawQRCode(ctx, x, y, size, qrImage = null) {
  ctx.save();
  // Clean white rounded tile with warm gold border
  const cornerRadius = 14;
  roundRect(ctx, x, y, size, size, cornerRadius);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#f8c773';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (qrImage) {
    const pad = 8;
    const innerSize = size - pad * 2;
    ctx.drawImage(qrImage, x + pad, y + pad, innerSize, innerSize);
  } else {
    // Fallback: procedural matrix if image is unavailable
    const pad = 10;
    const qrInnerSize = size - pad * 2;
    const matrixSize = NAVRATRI_FUN_QR.length;
    const cellSize = qrInnerSize / matrixSize;
    ctx.fillStyle = '#140420';
    for (let r = 0; r < matrixSize; r++) {
      const rowStr = NAVRATRI_FUN_QR[r];
      for (let c = 0; c < matrixSize; c++) {
        if (rowStr[c] === '1') {
          ctx.fillRect(
            Math.round(x + pad + c * cellSize),
            Math.round(y + pad + r * cellSize),
            Math.ceil(cellSize),
            Math.ceil(cellSize)
          );
        }
      }
    }
  }
  ctx.restore();
}



/**
 * Custom Vector Music Notes Emoji (Double Eighth Notes)
 */
function drawCustomMusicNotesEmoji(ctx, cx, cy, size = 14) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 16;

  const grad = ctx.createLinearGradient(-6 * s, -8 * s, 6 * s, 8 * s);
  grad.addColorStop(0, '#ff4081');
  grad.addColorStop(0.5, '#ff80ab');
  grad.addColorStop(1, '#ffb300');

  ctx.fillStyle = grad;
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.8 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left note head
  ctx.beginPath();
  ctx.ellipse(-5 * s, 4 * s, 3.2 * s, 2.2 * s, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Right note head
  ctx.beginPath();
  ctx.ellipse(3.5 * s, 1.5 * s, 3.2 * s, 2.2 * s, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Left stem
  ctx.beginPath();
  ctx.moveTo(-2.2 * s, 3 * s);
  ctx.lineTo(-2.2 * s, -5.5 * s);
  // Top connecting beam
  ctx.lineTo(6.5 * s, -8 * s);
  // Right stem
  ctx.lineTo(6.5 * s, 0.5 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Custom Vector Diya / Lamp (Aarti & Festivity)
 */
function drawCustomDiyaEmoji(ctx, cx, cy, size = 32) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 32;

  // Glowing Flame
  const flameGrad = ctx.createRadialGradient(0, -7 * s, 1 * s, 0, -7 * s, 10 * s);
  flameGrad.addColorStop(0, '#ffffff');
  flameGrad.addColorStop(0.3, '#ffeb3b');
  flameGrad.addColorStop(0.7, '#ff9800');
  flameGrad.addColorStop(1, 'rgba(244, 67, 54, 0)');

  ctx.beginPath();
  ctx.moveTo(0, -16 * s);
  ctx.quadraticCurveTo(5 * s, -9 * s, 4 * s, -4 * s);
  ctx.quadraticCurveTo(0, 0, -4 * s, -4 * s);
  ctx.quadraticCurveTo(-5 * s, -9 * s, 0, -16 * s);
  ctx.fillStyle = flameGrad;
  ctx.fill();

  // Brass Lamp Bowl
  const bowlGrad = ctx.createLinearGradient(-12 * s, 0, 12 * s, 10 * s);
  bowlGrad.addColorStop(0, '#ffd54f');
  bowlGrad.addColorStop(0.5, '#ffb300');
  bowlGrad.addColorStop(1, '#ff8f00');

  ctx.beginPath();
  ctx.moveTo(-12 * s, -1 * s);
  ctx.quadraticCurveTo(-10 * s, 9 * s, 0, 9 * s);
  ctx.quadraticCurveTo(10 * s, 9 * s, 12 * s, -1 * s);
  ctx.quadraticCurveTo(7 * s, 2 * s, 0, 2 * s);
  ctx.quadraticCurveTo(-7 * s, 2 * s, -12 * s, -1 * s);
  ctx.fillStyle = bowlGrad;
  ctx.fill();
  ctx.strokeStyle = '#fff8e1';
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws 4-point sparkle star in gold
 */
function drawSparkleStar(ctx, x, y, radius = 6, color = '#fce074') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.quadraticCurveTo(0, 0, 0, radius);
  ctx.quadraticCurveTo(0, 0, -radius, 0);
  ctx.quadraticCurveTo(0, 0, 0, -radius);
  ctx.fill();
  ctx.restore();
}

/**
 * Generates Unified Premium Vertical Navratri Digital Festival Pass
 * (Exact High-Quality Full HD 1080x1920 Resolution • 9:16 Aspect Ratio)
 */
export async function generateGarbaPass({ track, passNumber = null }) {
  const targetWidth = 1080;
  const targetHeight = 1920; // 1080x1920 Full HD Mobile / Story Pass
  const baseWidth = 630;
  const baseHeight = 1120; // Exact 9:16 proportional coordinate grid (630 / 1120 = 9 / 16)
  const scale = targetWidth / baseWidth; // Exactly 12 / 7 (~1.7142857)

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth; // 1080
  canvas.height = targetHeight; // 1920
  const ctx = canvas.getContext('2d');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(scale, scale);

  const lightYellow = '#fce074';
  const centerX = baseWidth / 2; // 315

  const [coverImg, qrImg] = await Promise.all([
    loadImage(track?.coverUrl),
    loadAdobeExpressQRImage(),
    typeof document !== 'undefined' && document.fonts?.ready ? document.fonts.ready : Promise.resolve(),
  ]);

  // 1. Transparent Canvas Background
  ctx.clearRect(0, 0, baseWidth, baseHeight);

  // 2. Outer Framed Container Geometry
  const cardX = 14;
  const cardY = 14;
  const cardW = baseWidth - cardX * 2; // 602
  const cardH = baseHeight - cardY * 2; // 1092
  const radius = 28;

  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, cardH, radius);

  // Deep Dark Brown / Near-Black Luxury Background Gradient
  const cardBg = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  cardBg.addColorStop(0, '#0a0406');
  cardBg.addColorStop(0.25, '#14080b');
  cardBg.addColorStop(0.6, '#18090d');
  cardBg.addColorStop(0.85, '#120709');
  cardBg.addColorStop(1, '#080304');
  ctx.fillStyle = cardBg;
  ctx.fill();

  // Ambient Warm Golden / Crimson Radial Glow
  const radialGlow = ctx.createRadialGradient(centerX, 300, 20, centerX, 300, 480);
  radialGlow.addColorStop(0, 'rgba(255, 152, 0, 0.15)');
  radialGlow.addColorStop(0.45, 'rgba(216, 27, 96, 0.08)');
  radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radialGlow;
  ctx.fill();

  ctx.clip(); // Clip inner decor

  ctx.restore(); // Unclip

  // 3. Double-Border Frame with Warm Golden Glow
  ctx.save();
  // Outer Border
  roundRect(ctx, cardX, cardY, cardW, cardH, radius);
  const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  borderGrad.addColorStop(0, '#f8c773');
  borderGrad.addColorStop(0.35, '#ff9800');
  borderGrad.addColorStop(0.7, '#e91e63');
  borderGrad.addColorStop(1, '#f8c773');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Subtle Inner Frame (8px inset)
  const innerX = cardX + 8;
  const innerY = cardY + 8;
  const innerW = cardW - 16;
  const innerH = cardH - 16;
  const innerRadius = 22;
  roundRect(ctx, innerX, innerY, innerW, innerH, innerRadius);
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.28)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // 4 Corner Gold Sparkles
  drawSparkleStar(ctx, innerX + 16, innerY + 16, 6, '#fce074');
  drawSparkleStar(ctx, innerX + innerW - 16, innerY + 16, 6, '#fce074');
  drawSparkleStar(ctx, innerX + 16, innerY + innerH - 16, 6, '#fce074');
  drawSparkleStar(ctx, innerX + innerW - 16, innerY + innerH - 16, 6, '#fce074');
  ctx.restore();

  // 4. Header (Centered Navratri.fun Branding & Festive Subtitle)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Logo: navratri.fun
  const logoY = cardY + 44;
  ctx.font = `800 30px ${PASS_FONT_FAMILY}`;
  const navText = 'navratri';
  const funText = '.fun';
  const navW = ctx.measureText(navText).width;
  const funW = ctx.measureText(funText).width;
  const logoStartX = centerX - (navW + funW) / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(navText, logoStartX, logoY);
  ctx.fillStyle = '#ff9800';
  ctx.fillText(funText, logoStartX + navW, logoY);

  // Subtitle (Comfortable, unified spacing below logo)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8c773';
  ctx.font = `bold 11.5px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.14em';
  ctx.fillText('✦  NAVRATRI GARBA FESTIVAL PASS  ✦', centerX, logoY + 26.5);
  ctx.restore();

  // 5. Compact "NOW PLAYING" Status Pill (Brought slightly closer to subtitle)
  ctx.save();
  ctx.font = `800 11px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.08em';

  const nowText = 'NOW PLAYING';
  const textWidth = ctx.measureText(nowText).width;
  const dotR = 3.6;
  const liveDotGap = 7;
  const padX = 13;
  const pillW = Math.round(padX + dotR * 2 + liveDotGap + textWidth + padX);
  const pillH = 25;
  const pillX = Math.round(centerX - pillW / 2);
  const pillY = logoY + 55;

  // Pill Container & Border
  roundRect(ctx, pillX, pillY - pillH / 2, pillW, pillH, pillH / 2);
  ctx.fillStyle = 'rgba(42, 14, 18, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Left Glowing Red Live Dot
  const dotX = pillX + padX + dotR;
  ctx.beginPath();
  ctx.arc(dotX, pillY, dotR, 0, Math.PI * 2);
  ctx.fillStyle = '#ff2b56';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(dotX, pillY, dotR + 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 43, 86, 0.28)';
  ctx.fill();

  // Aligned Text
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fce074';
  ctx.fillText(nowText, dotX + dotR + liveDotGap, pillY);
  ctx.restore();

  // 6. Large Centered Song Artwork Thumbnail (350px)
  const artSize = 350;
  const artX = Math.round(centerX - artSize / 2);
  const artY = pillY + 23;

  ctx.save();
  roundRect(ctx, artX, artY, artSize, artSize, 24);
  ctx.fillStyle = '#1c0a0c';
  ctx.fill();

  if (coverImg) {
    ctx.save();
    roundRect(ctx, artX, artY, artSize, artSize, 24);
    ctx.clip();
    ctx.drawImage(coverImg, artX, artY, artSize, artSize);
    ctx.restore();
  } else {
    drawCustomDiyaEmoji(ctx, centerX, artY + artSize / 2, 58);
  }

  // Double Golden Frame Border on Artwork
  roundRect(ctx, artX, artY, artSize, artSize, 24);
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = '#f8c773';
  ctx.stroke();

  roundRect(ctx, artX + 4, artY + 4, artSize - 8, artSize - 8, 20);
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.stroke();
  ctx.restore();

  // 7. Main Gujarati Song Title (Full Title in Single Line Without Cropping)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const songName = track?.name || 'ઝૂલણ મોરલી વાગી રે';
  const maxTitleWidth = cardW - 52; // Safe horizontal width within pass
  let titleFontSize = 34;
  ctx.font = `bold ${titleFontSize}px ${PASS_FONT_FAMILY}`;
  while (ctx.measureText(songName).width > maxTitleWidth && titleFontSize > 16) {
    titleFontSize -= 0.5;
    ctx.font = `bold ${titleFontSize}px ${PASS_FONT_FAMILY}`;
  }

  ctx.fillStyle = '#ffffff';
  ctx.letterSpacing = '0.01em';
  const gujTitleY = artY + artSize + 44;
  ctx.fillText(songName, centerX, gujTitleY);

  // 8. Song Information & Description (Centered Typography)
  // Transliterated English Title (Full Title in Single Line Without Cropping)
  const translit = track?.translit || 'Zulava Murli Vaagi Re';
  const maxTranslitWidth = cardW - 52;
  let translitFontSize = 21;
  ctx.font = `600 ${translitFontSize}px ${PASS_FONT_FAMILY}`;
  while (ctx.measureText(translit).width > maxTranslitWidth && translitFontSize > 13) {
    translitFontSize -= 0.5;
    ctx.font = `600 ${translitFontSize}px ${PASS_FONT_FAMILY}`;
  }

  ctx.fillStyle = '#fce074';
  const translitY = gujTitleY + 39;
  ctx.fillText(translit, centerX, translitY);

  // Artist with Mic Icon (Light balanced stroke and centered alignment)
  let artist = track?.artist ? track.artist : 'Jayesh Barot';
  if (artist.length > 36) {
    artist = artist.slice(0, 34) + '…';
  }
  ctx.font = `500 16px ${PASS_FONT_FAMILY}`;
  const artistTextW = ctx.measureText(artist).width;
  const micSize = 13.5;
  const micGap = 7;
  const artistBlockW = artistTextW + micSize + micGap;
  const micX = Math.round(centerX - artistBlockW / 2 + micSize / 2);
  const artistTextX = micX + micSize / 2 + micGap;
  const artistY = translitY + 31;

  drawSingerIcon(ctx, micX, artistY, micSize, '#f8c773');
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText(artist, artistTextX, artistY);
  ctx.restore();

  // 9. Decorative Divider (Minimal Stars & Horizontal Rules)
  const divY = artistY + 31;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(centerX - 160, divY);
  ctx.lineTo(centerX - 32, divY);
  ctx.moveTo(centerX + 32, divY);
  ctx.lineTo(centerX + 160, divY);
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.28)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  ctx.fillStyle = '#f8c773';
  ctx.font = `bold 11px ${PASS_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦   ✦   ✦', centerX, divY);
  ctx.restore();

  // 10. Pass/Credential Information (Structured 2x2 Grid placed above QR)
  const infoPanelX = cardX + 18;
  const infoPanelY = divY + 24;
  const infoPanelW = cardW - 36; // 566
  const infoPanelH = 166;

  ctx.save();
  roundRect(ctx, infoPanelX, infoPanelY, infoPanelW, infoPanelH, 18);
  ctx.fillStyle = 'rgba(20, 8, 10, 0.75)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.24)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Inner dividing lines
  ctx.beginPath();
  // Horizontal dividing line
  ctx.moveTo(infoPanelX + 16, infoPanelY + infoPanelH / 2);
  ctx.lineTo(infoPanelX + infoPanelW - 16, infoPanelY + infoPanelH / 2);
  // Vertical dividing line
  ctx.moveTo(centerX, infoPanelY + 12);
  ctx.lineTo(centerX, infoPanelY + infoPanelH - 12);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  const c1X = infoPanelX + 22;
  const c2X = centerX + 22;

  // Cell 1: ENTRY NIGHT (Top-Left)
  drawCalendarGridIcon(ctx, c1X + 6, infoPanelY + 24, 16, '#ff9800');
  ctx.fillStyle = 'rgba(255, 245, 230, 0.75)';
  ctx.font = `bold 11px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.04em';
  ctx.fillText('ENTRY NIGHT', c1X + 26, infoPanelY + 26);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18.5px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = 'normal';
  ctx.fillText('Night 01 – 09', c1X, infoPanelY + 56);

  // Cell 2: VENUE (Top-Right)
  drawVenuePinIcon(ctx, c2X + 6, infoPanelY + 24, 16, '#ff9800');
  ctx.fillStyle = 'rgba(255, 245, 230, 0.75)';
  ctx.font = `bold 11px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.04em';
  ctx.fillText('VENUE', c2X + 26, infoPanelY + 26);

  ctx.fillStyle = '#ffb300';
  ctx.font = `bold 18.5px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = 'normal';
  ctx.fillText('Navratri.fun', c2X, infoPanelY + 56);

  // Cell 3: GATE / TIMING (Bottom-Left)
  const r2Y = infoPanelY + infoPanelH / 2;
  drawClockGridIcon(ctx, c1X + 6, r2Y + 24, 16, '#ff9800');
  ctx.fillStyle = 'rgba(255, 245, 230, 0.75)';
  ctx.font = `bold 11px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.04em';
  ctx.fillText('GATE / TIMING', c1X + 26, r2Y + 26);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18.5px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = 'normal';
  ctx.fillText('Gate Open (Full Night)', c1X, r2Y + 56);

  // Cell 4: ACCESS TIER (Bottom-Right - Tailored 17.5px weight so it fits naturally)
  drawStarGridIcon(ctx, c2X + 6, r2Y + 24, 16, '#ff9800');
  ctx.fillStyle = 'rgba(255, 245, 230, 0.75)';
  ctx.font = `bold 11px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.04em';
  ctx.fillText('ACCESS TIER', c2X + 26, r2Y + 26);

  ctx.fillStyle = '#ffca28';
  ctx.font = `bold 17.5px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = 'normal';
  ctx.fillText('VIP All-Access Pass', c2X, r2Y + 56);
  ctx.restore();

  // 11. Full-Width Rounded QR Listening Section (Positioned directly above footer)
  const qrPanelX = cardX + 18;
  const qrPanelY = infoPanelY + infoPanelH + 24;
  const qrPanelW = cardW - 36; // 566
  const qrPanelH = 180;

  ctx.save();
  roundRect(ctx, qrPanelX, qrPanelY, qrPanelW, qrPanelH, 18);
  ctx.fillStyle = 'rgba(24, 10, 12, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Left: Scannable Adobe Express QR Code (144px)
  const qrSize = 144;
  const qrX = qrPanelX + 18;
  const qrY = qrPanelY + 18;
  drawQRCode(ctx, qrX, qrY, qrSize, qrImg);

  // Right Compartment
  const qTextX = qrPanelX + 178;
  ctx.textBaseline = 'middle';

  // SCAN TO LISTEN NOW
  ctx.fillStyle = '#fce074';
  ctx.font = `bold 16px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = '0.06em';
  ctx.fillText('SCAN TO LISTEN NOW', qTextX, qrPanelY + 34);

  // navratri.fun
  ctx.fillStyle = '#ff9800';
  ctx.font = `bold 20px ${PASS_FONT_FAMILY}`;
  ctx.letterSpacing = 'normal';
  ctx.fillText('navratri.fun', qTextX, qrPanelY + 61);

  // Gujarati Supporting Text with Custom Music Notes Emoji (+3px breathing room from URL)
  drawCustomMusicNotesEmoji(ctx, qTextX + 8, qrPanelY + 92, 14.5);
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 14px ${PASS_FONT_FAMILY}`;
  ctx.fillText('ગરબા નો લાઈવ આનંદ માણો', qTextX + 22, qrPanelY + 92);

  // Supporting note 1
  ctx.fillStyle = 'rgba(255, 245, 230, 0.80)';
  ctx.font = `500 12.5px ${PASS_FONT_FAMILY}`;
  ctx.fillText('Play instantly on any phone or browser', qTextX, qrPanelY + 118);

  // Supporting note 2
  ctx.fillStyle = '#f8c773';
  ctx.font = `600 12px ${PASS_FONT_FAMILY}`;
  ctx.fillText('✦ No app download required • 100% Free ✦', qTextX, qrPanelY + 144);
  ctx.restore();

  // 12. Footer Bar (with UI Outline Icons: Sparkle, Music, Ticket)
  const randNum = Math.floor(100 + Math.random() * 900);
  const randSuffix = Math.floor(1000 + Math.random() * 9000);
  const serialNo = passNumber || `NF-2026-${randNum}-${randSuffix}`;

  const footerY = cardY + cardH - 34;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cardX + 20, footerY - 10);
  ctx.lineTo(cardX + cardW - 20, footerY - 10);
  ctx.strokeStyle = 'rgba(248, 199, 115, 0.16)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.font = `500 12px ${PASS_FONT_FAMILY}`;

  const t1 = 'navratri.fun © 2026';
  const t2 = 'Authentic Gujarati Garba';
  const t3 = 'VIP Festival Pass';
  const dot = '•';

  const w1 = ctx.measureText(t1).width;
  const w2 = ctx.measureText(t2).width;
  const w3 = ctx.measureText(t3).width;
  const wDot = ctx.measureText(dot).width;

  const iconW = 14;
  const itemGap = 6;
  const footerDotGap = 10;

  const seg1W = iconW + itemGap + w1;
  const seg2W = iconW + itemGap + w2;
  const seg3W = iconW + itemGap + w3;

  const totalW = seg1W + footerDotGap * 2 + wDot + seg2W + footerDotGap * 2 + wDot + seg3W;
  let curX = centerX - totalW / 2;
  const iconCenterY = footerY + 8;

  // 1. Sparkle/Star Icon + navratri.fun © 2026
  drawFooterSparkleIcon(ctx, curX + iconW / 2, iconCenterY, 12, '#f8c773');
  curX += iconW + itemGap;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';
  ctx.fillText(t1, curX, iconCenterY);
  curX += w1 + footerDotGap;

  // Dot 1
  ctx.fillStyle = 'rgba(248, 199, 115, 0.5)';
  ctx.fillText(dot, curX, iconCenterY);
  curX += wDot + footerDotGap;

  // 2. Music/Rhythm Note Icon + Authentic Gujarati Garba
  drawFooterMusicIcon(ctx, curX + iconW / 2, iconCenterY, 12, '#f8c773');
  curX += iconW + itemGap;
  ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';
  ctx.fillText(t2, curX, iconCenterY);
  curX += w2 + footerDotGap;

  // Dot 2
  ctx.fillStyle = 'rgba(248, 199, 115, 0.5)';
  ctx.fillText(dot, curX, iconCenterY);
  curX += wDot + footerDotGap;

  // 3. VIP Ticket Icon + VIP Festival Pass
  drawFooterTicketIcon(ctx, curX + iconW / 2, iconCenterY, 13, '#f8c773');
  curX += iconW + itemGap;
  ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';
  ctx.fillText(t3, curX, iconCenterY);
  ctx.restore();

  // Export Results
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  const blob = await new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0);
    } else {
      resolve(null);
    }
  });

  let file = null;
  if (blob) {
    try {
      file = new File([blob], `navratri-pass-${track?.id || '2026'}.png`, {
        type: 'image/png',
      });
    } catch {
      file = blob;
    }
  }

  return { canvas, dataUrl, blob, file, serialNo };
}



