import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule = "Overlap rows of circular scales.";
export const physics = "Undulating rows";
export const parameter = {
  label: "Scale radius",
  min: 10,
  max: 46,
  initial: 20,
};
export const gesture = "Brush against the scales to lift their edges.";
export default function draw({ touch, context, rng, time = 0, detail = 20 }) {
  const noise = (next) => new SimplexNoise(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    context.save();
    context.strokeStyle = "#fff";
    context.fillStyle = "#000";
    context.lineWidth = 4;
    var clr = ["#5c7d72", "#a6d2c5", "#74ab9e", "#37776d"];
    var r = detail;
    var border = 20;
    var a = 0;
    for (var z = width - border; z > 0; z -= r) {
      context.save();
      if (a % 2 == 0) {
        context.translate(0, z);
      } else {
        context.translate(1 - r, z);
      }
      for (var x = 0; x < width / r; x++) {
        context.beginPath();
        context.fillStyle = tinycolor(clr[Math.floor(random() * clr.length)])
          .lighten(5)
          .toString();
        const lift = time
          ? r * 0.36 * Math.sin(3 * time - x * 0.85 - a * 0.5)
          : 0;
        if (p) {
          const dx = x * r * 2 + (a % 2 ? 1 - r : 0) - p.x - p.dx,
            dy = z - p.y - p.dy;
          const f = p.strength * Math.exp(-(dx * dx + dy * dy) / 4800);
          context.ellipse(
            x * r * 2,
            lift - r * f * 0.65,
            r,
            r * (1 - 0.92 * f),
            0,
            0,
            7,
          );
        } else context.arc(x * r * 2, lift, r, 0, Math.PI * 2);
        context.stroke();
        context.fill();
      }
      context.restore();
      a++;
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
