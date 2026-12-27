import SimplexNoise from "simplex-noise";
export const rule = "Walk a triangular lattice one segment at a time.";
export const parameter = { label: "Step length", min: 4, max: 50, initial: 20 };
export const physics = "Tension along a chain";
export const gesture = "Pull the chain sideways and let the links recoil.";
export default function draw({ touch, context, rng, time = 0, detail = 20 }) {
  var random = rng;
  var lineLength = detail;
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    context.translate(width / 2, 0);
    context.strokeStyle = "black";

    context.moveTo(0, 0);
    var lx, ly;
    for (var z = 0; z < 100; z++) {
      var simplex = new SimplexNoise(random);
      var r = simplex.noise2D(6, 0.9);
      var x, y;
      if ((Math.abs(r) < 0.33 && ly != 0) || (lx != 0 && ly != 0)) {
        if (r > 0) x = lineLength;
        else x = -1 * lineLength;
        y = 0;
      } else if (
        Math.abs(r) < 0.66 &&
        lx != lineLength * Math.cos((Math.PI * 2) / 3)
      ) {
        if (lx < 0) {
          x = lineLength * Math.cos((Math.PI * 2) / 3);
          y = lineLength * Math.sin((Math.PI * 2) / 3);
        } else {
          x = lineLength * Math.cos((Math.PI * 2) / 6);
          y = lineLength * Math.sin((Math.PI * 2) / 6);
        }
      } else {
        if (lx < 0) {
          x = lineLength * Math.cos(((Math.PI * 2) / 3) * 2);
          y = lineLength * Math.sin(((Math.PI * 2) / 3) * 2);
        } else {
          x = lineLength * Math.cos(((Math.PI * 2) / 6) * -1);
          y = lineLength * Math.sin(((Math.PI * 2) / 6) * -1);
        }
      }
      lx = x;
      ly = y;
      if (time) x += 1.7 * Math.sin(3 * time - z * 0.2);
      if (p) {
        const end = touch.point(context, x, y);
        const weight = Math.exp(-(((end.y - p.y) / 95) ** 2)) * p.strength;
        context.lineTo(x + weight * (p.dx + 18), y + weight * p.dy);
      } else context.lineTo(x, y);
      context.translate(x, y);
    }
    context.stroke();
  }
}
