import SimplexNoise from "simplex-noise";
export const rule = "Trace a jagged contour across a rotated plane.";
export const physics = "Windblown snow";
export const parameter = {
  label: "Ridge spacing",
  min: 3,
  max: 14,
  initial: 8,
};
export default function draw({ context, rng, time = 0, detail = 8 }) {
  let dy, nx, ny;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500,
    height = 500;
  {
    context.save();
    context.fillStyle = "#84b9e4";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#000";
    var border = 20;
    var x = width / 2;
    var y = border * 2;

    context.save();
    while (y < width) {
      dy = border + random() * border * detail;
      nx = x - dy + dy * 2 * random();
      ny = y + dy;
      context.fillStyle = "#eee";
      context.beginPath();
      context.moveTo(x - 500, y + 500);
      context.lineTo(nx - 500, ny + 500);
      context.lineTo(nx, ny);
      context.lineTo(x, y);
      context.lineTo(x - 500, y + 500);
      context.closePath();
      context.fill();
      context.stroke();
      context.fillStyle = "#fff";
      context.beginPath();
      context.moveTo(x + 500, y + 500);
      context.lineTo(nx + 500, ny + 500);
      context.lineTo(nx, ny);
      context.lineTo(x, y);
      context.lineTo(x + 500, y + 500);
      context.closePath();
      context.fill();
      context.stroke();
      x = nx;
      y = ny;
    }
    context.restore();
    if (time) {
      context.fillStyle = "#fff";
      for (let i = 0; i < 190; i++) {
        const speed = 27 + (i % 7) * 7;
        const py = (i * 89 + speed * time) % 500,
          px = (i * 131 + speed * time * 0.7 + 12 * Math.sin(time + i)) % 500;
        context.fillRect(px, py, 1 + (i % 3), 1 + (i % 3));
      }
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
