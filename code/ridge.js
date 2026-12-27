import SimplexNoise from "simplex-noise";
export const rule = "Trace a jagged contour across a rotated plane.";
export default function draw({ context, rng }) {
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
      dy = border + random() * border * 8;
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
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
