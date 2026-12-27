import SimplexNoise from "simplex-noise";
export const rule =
  "Fill nearly square plots with circles, switching colour at a radial threshold.";
export const physics = "Ripples from the centre";
export const parameter = {
  label: "Smallest lot",
  min: 6,
  max: 28,
  initial: 10,
};
export const gesture = "Press a quadrant to slide its rows and columns apart.";
export default function draw({ touch, context, rng, time = 0, detail = 10 }) {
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
    if (Math.abs(w - h) / w < 0.001 && Math.abs(w - h) / h < 0.001) {
      var d = Math.sqrt(Math.pow(sX + w / 2, 2) + Math.pow(sY + h / 2, 2));
      if (d < 210) {
        context.fillStyle = "#E84855";
      } else {
        context.fillStyle = "#95A472";
      }
      context.beginPath();
      context.arc(
        sX + w / 2,
        sY + h / 2,
        (h / 2) * (time ? 0.66 + 0.32 * Math.cos(d * 0.1 - time * 4) : 0.9),
        0,
        Math.PI * 2,
      );
      context.fill();
    } else {
      if (w > h) {
        context.fillStyle = "#A09BE7";
      } else {
        context.fillStyle = "#5F00BA";
      }
      if (p) {
        const at = touch.point(context, sX + w / 2, sY + h / 2);
        const f =
          p.strength *
          Math.exp(-((at.x - p.x) ** 2 + (at.y - p.y) ** 2) / 18000);
        context.save();
        context.translate(
          w > h ? f * (p.dx + 18) : 0,
          w > h ? 0 : f * (p.dy - 18),
        );
      }
      context.fillRect(sX + 2, sY + 2, w - 4, h - 4);
      if (p) context.restore();
    }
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
    context.fillStyle = "#FFF2F1";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate(Math.PI / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate(Math.PI);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate((Math.PI * 3) / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
