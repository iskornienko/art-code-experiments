import SimplexNoise from "simplex-noise";
export const rule = "String circles of different radii along a path.";
export const physics = "Pendulums of different lengths";
export const parameter = { label: "Bead radius", min: 6, max: 50, initial: 30 };
export const gesture = "Pull a strand of beads away from the arch.";
export default function draw({ touch, context, rng, time = 0, detail = 30 }) {
  let y;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "rgba(198,225,229,.3)";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width);
    var rr = [];
    var dd = [];
    var b = 20;
    var x = b;
    while (x < width) {
      var r = 2 + random() * detail;
      rr.push(r);
      dd.push(rr.reduce((partialSum, a) => partialSum + a, 0) * 2 + b - r);
      x += r;
    }
    for (var a = 0; a < dd.length; a++) {
      var lx = 0;
      var ly = 1 - dd[a];
      var z = ["rgba(248,193,111,", "rgba(247,106,86,"];
      var c = z[Math.floor(random() * z.length)];
      for (var theta = 0; theta <= Math.PI * 2 + 0.1; theta += 0.01) {
        x = dd[a] * Math.sin(theta);
        y = dd[a] * Math.cos(theta);
        var d = Math.sqrt(
          Math.pow(Math.max(lx, x) - Math.min(lx, x), 2) +
            Math.pow(Math.max(ly, y) - Math.min(ly, y), 2),
        );
        if (d > rr[a] * 2) {
          context.save();
          context.beginPath();
          context.fillStyle = c + (width - dd[a] + 30) / width + ")";
          if (time)
            context.rotate(0.14 * Math.sin(time * Math.sqrt(700 / dd[a])));
          if (p) {
            const at = touch.point(context, x, y);
            const f =
              Math.exp(
                -(((dd[a] - Math.hypot(p.x - 250, p.y - 500)) / 26) ** 2) -
                  ((at.x - p.x) ** 2 + (at.y - p.y) ** 2) / 20000,
              ) * p.strength;
            context.translate(f * p.dx, f * (p.dy - 28));
          }
          context.arc(x, y, rr[a], 0, Math.PI * 2, false);
          context.fill();
          context.closePath();
          context.restore();
          lx = x;
          ly = y;
        }
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
