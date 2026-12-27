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
export default function draw({ context, rng, time = 0, detail = 52 }) {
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
    context.translate(width / 2 + random() * 50, height / 2 + random() * 50);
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
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
