/**
 * Procedural Canvas Generators & Alpha-Map Builders for the 3D Bottle Experience.
 * Guarantees crisp 2048px textures if external assets fail to load, and constructs
 * the State A ("FADE") and State B ("SHAVE") label alpha maps.
 */

export function createProceduralObjectSheet(): HTMLCanvasElement {
  const W = 2048;
  const H = 1365;
  const cw = W / 3;
  const ch = H / 2;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, W, H);

  // Cell 0 (0,0): Open barber scissors, diagonal
  ctx.save();
  ctx.translate(cw * 0.5, ch * 0.5);
  ctx.rotate(-0.65);
  ctx.fillStyle = "#d8dce2";
  ctx.strokeStyle = "#8a929e";
  ctx.lineWidth = 5;

  // Blade A
  ctx.save();
  ctx.rotate(0.24);
  ctx.beginPath();
  ctx.moveTo(-30, -10);
  ctx.lineTo(220, -14);
  ctx.lineTo(195, 6);
  ctx.lineTo(-30, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-135, -24);
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#cfd4dc";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-172, -34, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Blade B
  ctx.save();
  ctx.rotate(-0.24);
  ctx.beginPath();
  ctx.moveTo(-30, -10);
  ctx.lineTo(220, 14);
  ctx.lineTo(195, -6);
  ctx.lineTo(-30, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-135, 24);
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#b8bec8";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-172, 34, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pivot screw
  ctx.fillStyle = "#484d56";
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cell 1 (1,0): Barber comb
  ctx.save();
  ctx.translate(cw * 1.5, ch * 0.5);
  ctx.rotate(0.68);
  ctx.fillStyle = "#2b2d33";
  ctx.fillRect(-215, -42, 430, 24);
  for (let x = -205; x <= 205; x += 11) {
    const toothW = x < 0 ? 5 : 4;
    ctx.fillRect(x, -18, toothW, 64);
  }
  ctx.restore();

  // Cell 2 (2,0): Cordless metal/black hair clipper
  ctx.save();
  ctx.translate(cw * 2.5, ch * 0.5);
  ctx.rotate(-0.62);
  // Silver blade head
  ctx.fillStyle = "#d4d8de";
  ctx.fillRect(-58, -210, 116, 56);
  for (let x = -54; x <= 50; x += 8) {
    ctx.fillRect(x, -224, 4, 16);
  }
  // Matte black body
  ctx.fillStyle = "#1f2126";
  ctx.beginPath();
  ctx.roundRect(-64, -160, 128, 340, [24, 24, 52, 52]);
  ctx.fill();
  // Chrome shield accent
  ctx.fillStyle = "#cfd5dd";
  ctx.beginPath();
  ctx.roundRect(-48, -150, 96, 74, [12, 12, 38, 38]);
  ctx.fill();
  // Taper lever
  ctx.fillStyle = "#3a3d45";
  ctx.fillRect(-82, -125, 18, 62);
  ctx.restore();

  // Helper for hair clippings in Cells 3 & 4
  const drawHairClump = (cx: number, cy: number, count: number, spread: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#463e39";
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const a1 = ((i * 73.1) % 360) * (Math.PI / 180);
      const rad = (((i * 29.7) % 100) / 100) * spread;
      const px = Math.cos(a1) * rad;
      const py = Math.sin(a1) * rad;
      const rot = ((i * 47.3) % 314) / 100;
      const len = 26 + ((i * 19) % 28);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px - Math.cos(rot) * len * 0.5, py - Math.sin(rot) * len * 0.5);
      ctx.quadraticCurveTo(
        px + 6,
        py - 6,
        px + Math.cos(rot) * len * 0.5,
        py + Math.sin(rot) * len * 0.5
      );
      ctx.stroke();
    }
    ctx.restore();
  };

  // Cell 3 (0,1): Small clump of dark hair clippings
  drawHairClump(cw * 0.5, ch * 1.5, 165, 125);

  // Cell 4 (1,1): Smaller clump of hair clippings
  drawHairClump(cw * 1.5, ch * 1.5, 82, 105);

  // Cell 5 (2,1): Loose single hair strands
  ctx.save();
  ctx.translate(cw * 2.5, ch * 1.5);
  ctx.strokeStyle = "#48403a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const strands = [
    [-110, -140, -165, 10, -70, 155],
    [-10, -150, -65, 0, 30, 145],
    [95, -130, 45, 15, 125, 150],
  ];
  for (const [x0, y0, qx, qy, x1, y1] of strands) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(qx, qy, x1, y1);
    ctx.stroke();
  }
  ctx.restore();

  return canvas;
}

export function createProceduralLabelCanvas(
  shopName: string,
  productWord: string,
  displayFontFamily: string
): HTMLCanvasElement {
  const W = 2048;
  const H = 1360;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Pure black background, pure white artwork so luminance / Green channel = 1.0 in Three.js alphaMap
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";

  // Double border frame
  ctx.lineWidth = 11;
  ctx.strokeRect(110, 72, W - 220, H - 144);
  ctx.lineWidth = 5;
  ctx.strokeRect(134, 96, W - 268, H - 192);

  // Top shop name
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 84px ${displayFontFamily}`;
  ctx.fillText(shopName.toUpperCase(), W / 2, 195);

  // Top rule
  ctx.beginPath();
  ctx.moveTo(420, 272);
  ctx.lineTo(W - 420, 272);
  ctx.stroke();

  // Product name ("FADE" or "SHAVE")
  ctx.font = `700 275px ${displayFontFamily}`;
  ctx.fillText(productWord.toUpperCase(), W / 2, 468);

  // Mid rule
  ctx.beginPath();
  ctx.moveTo(320, 650);
  ctx.lineTo(W - 320, 650);
  ctx.stroke();

  // Crossed scissors & comb emblem at (W/2, 835)
  const cx = W / 2;
  const cy = 835;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.66);
  ctx.fillRect(-175, -22, 350, 15);
  for (let t = -165; t <= 165; t += 14) {
    ctx.fillRect(t, -7, 6, 32);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.66);
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-110, -28);
  ctx.lineTo(175, 22);
  ctx.moveTo(-110, 28);
  ctx.lineTo(175, -22);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-142, -38, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-142, 38, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Side batch specs
  ctx.font = `600 34px monospace`;
  ctx.fillText("FINE MIST // SOHO", 410, 835);
  ctx.fillText("250 ML // 8.5 OZ", W - 410, 835);

  // Bottom rule
  ctx.beginPath();
  ctx.moveTo(320, 1015);
  ctx.lineTo(W - 320, 1015);
  ctx.stroke();

  // Bottom line
  ctx.font = `700 68px ${displayFontFamily}`;
  ctx.fillText("BARBER WATER SPRAY", W / 2, 1085);

  // Signature wave
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 170, 1192);
  ctx.bezierCurveTo(cx - 85, 1140, cx - 30, 1225, cx + 45, 1162);
  ctx.bezierCurveTo(cx + 95, 1135, cx + 130, 1210, cx + 185, 1168);
  ctx.stroke();

  return canvas;
}

/**
 * Builds State B's label alphaMap canvas from a source label image/canvas by
 * masking the product-word band in pure black and stretching `stateBWord` in white.
 */
export function buildStateBLabelAlphaCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  stateBWord: string,
  displayFontFamily: string
): HTMLCanvasElement {
  const W = 2048;
  const H = 1360;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(source, 0, 0, W, H);

  // Black out the product-name band (between top rule y=278 and mid rule y=644)
  const rectX = 220;
  const rectY = 282;
  const rectW = W - 440;
  const rectH = 358;
  ctx.fillStyle = "#000000";
  ctx.fillRect(rectX, rectY, rectW, rectH);

  // Measure and stretch State-B word ("SHAVE") in pure white condensed display
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 280px ${displayFontFamily}`;
  const metrics = ctx.measureText(stateBWord.toUpperCase());
  const measuredW = Math.max(metrics.width, 1);
  const targetW = 920;
  const scaleX = targetW / measuredW;

  ctx.save();
  ctx.translate(W / 2, rectY + rectH * 0.53);
  ctx.scale(scaleX, 1);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(stateBWord.toUpperCase(), 0, 0);
  ctx.restore();

  return canvas;
}
