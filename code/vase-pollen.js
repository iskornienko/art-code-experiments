import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule = "Keep pollen grains outside a protected central disk.";
export const physics = "Vortex around a disk";
export const parameter = {
  label: "Core radius",
  min: 25,
  max: 110,
  initial: 52,
};
export const gesture =
  "Drag the blue vase through the pollen to leave a golden smear.";
export default function draw({ touch, context, rng, time = 0, detail = 52 }) {
  const noise = (next) => new SimplexNoise(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return r;
  }
  const width = 500,
    height = 500;
  {
    var maxRadius = 350;
    var minRadius = detail;
    context.save();
    const cx = 250 + random() * 50,
      cy = 250 + random() * 50;
    const vase = touch && (touch.data.vase ??= { x: 0, y: 0, trail: [] });
    if (touch)
      touch.pick = (x, y) => {
        if (Math.hypot(x - cx - vase.x, y - cy - vase.y) > detail + 3) return;
        const ox = vase.x,
          oy = vase.y;
        return {
          move(u, v) {
            const nx =
              Math.max(21 + detail, Math.min(479 - detail, cx + ox + u - x)) -
              cx;
            const ny =
              Math.max(21 + detail, Math.min(479 - detail, cy + oy + v - y)) -
              cy;
            const steps = Math.ceil(Math.hypot(nx - vase.x, ny - vase.y) / 4);
            for (let j = 0; j < steps; j++) {
              vase.trail.push([
                vase.x + ((nx - vase.x) * j) / steps,
                vase.y + ((ny - vase.y) * j) / steps,
              ]);
            }
            vase.x = nx;
            vase.y = ny;
            if (vase.trail.length > 1200)
              vase.trail.splice(0, vase.trail.length - 1200);
          },
        };
      };
    context.translate(cx, cy);
    function disk() {
      context.fillStyle = tinycolor("rgb(157,215,233)").lighten(10).toString();
      context.beginPath();
      context.arc(1, 1, minRadius, 0, 2 * Math.PI);
      context.fill();
      context.fillStyle = tinycolor("rgb(0,99,126)").lighten(12).toString();
      context.beginPath();
      context.arc(1, 1, minRadius * 0.7, 0, 2 * Math.PI);
      context.fill();
      context.fillStyle = tinycolor("rgb(157,215,233)").lighten(0).toString();
      context.beginPath();
      context.arc(1, 1, minRadius * 0.5, 0, 2 * Math.PI);
      context.fill();
    }
    if (!vase?.trail.length) disk();
    for (var x = 0; x < 10000; x++) {
      var a = Math.abs(rng()) * 2 * Math.PI;
      var d = Math.abs(rng()) * maxRadius;
      if (d < minRadius + 5) {
        d = minRadius + Math.abs(rng()) * 5 + 5;
      }
      if (d * random() < 1) {
        context.fillStyle = "rgb(231,204,75)";
        if (time) {
          a += time * 1.7 * (minRadius / d) ** 1.6;
          d += Math.min(6, d - minRadius - 3) * Math.sin(time * 2 + x);
        }
        context.fillRect(d * Math.cos(a), d * Math.sin(a), 2, 2);
      }
    }
    if (vase?.trail.length) {
      context.fillStyle = "#ffffff30";
      for (const [x, y] of vase.trail) {
        context.beginPath();
        context.arc(x, y, detail, 0, 7);
        context.fill();
      }
      context.fillStyle = "#e7bd2870";
      vase.trail.forEach(([x, y], i) => {
        const [a, b] = vase.trail[i + 1] ?? [vase.x, vase.y];
        for (let j = 0; j < 44; j++) {
          const phase = j * 2.4 + i * 0.014,
            r = detail * (0.22 + 0.79 * Math.abs(Math.sin(j * 17.4)));
          const px = x + r * Math.cos(phase),
            py = y + r * Math.sin(phase);
          context.beginPath();
          context.moveTo(px, py);
          context.lineTo(px + (a - x) * 1.5, py + (b - y) * 1.5);
          context.strokeStyle = "#dfb72360";
          context.stroke();
          if (j % 3 === 0) context.fillRect(px, py, 2, 2);
        }
      });
      context.translate(vase.x, vase.y);
      disk();
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
