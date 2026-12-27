import SimplexNoise from "simplex-noise";
export const rule = "Recursively split the available land into smaller plots.";
export const physics = "Heat expansion";
export const parameter = { label: "Smallest lot", min: 4, max: 21, initial: 4 };
export const gesture =
  "Drag a block from its plot and release it to snap back.";
export default function draw({ touch, context, rng, time = 0, detail = 4 }) {
  const noise = (next) => new SimplexNoise(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  var minD = detail;
  function recDraw(context, sX, sY, tW, tH) {
    if (tW < minD || tH < minD) return;
    var w = Math.max(minD, tW * random());
    var h = Math.max(minD, tH * random());
    const raised = p && p.x >= sX && p.x < sX + w && p.y >= sY && p.y < sY + h;
    if (raised) {
      context.save();
      context.translate((p.dx - 5) * p.strength, (p.dy - 8) * p.strength);
      context.shadowColor = "#1118";
      context.shadowBlur = 9;
      context.shadowOffsetY = 6;
    }
    if (Math.abs(w - h) / w < 0.001 && Math.abs(w - h) / h < 0.001) {
      var clrs = ["#BDBF09", "#D96C06"];
      context.fillStyle = clrs[Math.floor(clrs.length * random())];
      context.beginPath();
      context.arc(sX + w / 2, sY + h / 2, (h / 2) * 0.9, 0, Math.PI * 2);
      context.fill();
    } else {
      var clrs = ["#2292A4", "#0F0A0A"];
      context.fillStyle = clrs[Math.floor(clrs.length * random())];
      const inset = time
        ? Math.min(
            w / 2,
            h / 2,
            2 + 1.9 * Math.sin(time * 2 - sX * 0.018 - sY * 0.015),
          )
        : 2;
      context.fillRect(sX + inset, sY + inset, w - 2 * inset, h - 2 * inset);
    }
    if (raised) context.restore();
    if (rng() > 0.5) {
      recDraw(context, sX + w, sY + 0, tW - w, tH);
      recDraw(context, sX + 0, sY + h, w, tH - h);
    } else {
      recDraw(context, sX + w, sY + 0, tW - w, h);
      recDraw(context, sX + 0, sY + h, tW, tH - h);
    }
    return;
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    context.fillStyle = "#F5EFED";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.fillRect(0, 0, width, width);
    context.save();
    var sX = 20;
    var sY = 20;
    var tW = width - 40;
    var tH = width - 40;
    recDraw(context, sX, sY, tW, tH);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
