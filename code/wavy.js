import SimplexNoise from "simplex-noise";
export const rule = "Draw successive lines towards shifting targets.";
export const parameter = { label: "Line count", min: 5, max: 80, initial: 20 };
export const physics = "Standing waves";
export const gesture =
  "Pluck one trace and release it to send waves both ways.";
export default function draw({ touch, context, rng, time = 0, detail = 20 }) {
  const noise = (next) => new SimplexNoise(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return r;
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);

    for (var y = 1; y < detail; y++) {
      var target = y * (width / detail);
      const plucked = p && Math.round((p.y * detail) / 500) === y;
      function wave(x) {
        if (!plucked) return 0;
        const r = Math.abs(x - p.x),
          t = p.release || 0;
        return (
          (p.dy - 24) *
          Math.exp(-(((r - t * 340) / 58) ** 2) - t * 3) *
          Math.cos(t * 21)
        );
      }
      var yLoc = target;
      context.beginPath();
      context.moveTo(0, yLoc);
      var first = true;
      context.strokeStyle = "#666";
      for (var x = 0; x < width; x++) {
        if (
          Math.sqrt(
            Math.pow(x - width / 2, 2) + Math.pow(target - width / 2, 2),
          ) > 155
        ) {
          if (!first) {
            context.stroke();
            context.lineWidth = 1;
            context.strokeStyle = "#666";
            context.beginPath();
            context.moveTo(x, yLoc);
            first = true;
          }
          context.lineTo(x, target + wave(x));
          continue;
        }
        if (first) {
          context.stroke();
          context.strokeStyle = "red";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(x, yLoc);
        }
        first = false;
        yLoc += random() * (((width - target) / width) * 10);
        if (Math.abs((yLoc - target) / target) > 0.01) {
          yLoc += yLoc > target ? -1 : 1;
        }
        if (x - width) {
          yLoc += yLoc > target ? -1 : 1;
        }
        const envelope = Math.max(
          0,
          1 - ((x - 250) ** 2 + (target - 250) ** 2) / 155 ** 2,
        );
        context.lineTo(
          x,
          yLoc +
            wave(x) +
            12 * envelope * Math.sin(x * 0.08) * Math.sin(4 * time),
        );
      }
      context.stroke();
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
