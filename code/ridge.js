import SimplexNoise from "simplex-noise";
export const rule = "Trace a jagged contour across a rotated plane.";
export const physics = "Windblown snow";
export const parameter = {
  label: "Ridge spacing",
  min: 3,
  max: 14,
  initial: 8,
};
export const gesture =
  "Drag sideways to orbit the ridge, or vertically to tilt it.";
export default function draw({ touch, context, rng, time = 0, detail = 8 }) {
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
    const camera = touch && (touch.data.camera ??= { yaw: 0, pitch: 0 });
    if (touch)
      touch.pick = (a, b) => {
        const { yaw, pitch } = camera;
        return {
          move: (u, v) => {
            camera.yaw = yaw + ((u - a) * Math.PI) / 235;
            camera.pitch = Math.max(
              -0.32,
              Math.min(0.32, pitch + (v - b) * 0.006),
            );
          },
        };
      };
    const orbit = camera && (camera.yaw || camera.pitch);
    const ridge = [[x, y]];
    while (y < width) {
      dy = border + random() * border * detail;
      nx = x - dy + dy * 2 * random();
      ny = y + dy;
      if (orbit) {
        ridge.push([nx, ny]);
        x = nx;
        y = ny;
        continue;
      }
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
    if (orbit) drawMassif(context, ridge, camera);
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

// Extend the seeded crest into the foreground. Each contour runs down
// both flanks to the base. Close the far side with a second ridgeline.
function drawMassif(c, crest, { yaw, pitch }) {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  function project(x, y, z) {
    const depth = z * cy - (x - 250) * sy;
    return [
      250 + (x - 250) * cy + z * sy,
      250 + (y - 250) * cp - depth * sp,
      depth * cp + (y - 250) * sp,
    ];
  }
  const faces = [];
  crest.push([crest.at(-1)[0], 1200]);
  for (const side of [-1, 1]) {
    let prev;
    for (const [x, y] of crest) {
      const z = side * (y - 40) * 0.84;
      const peak = side === 1 ? x : 250 - (x - 250) * 0.55;
      const row = [
        project(peak - 1200 + y, 1200, z),
        project(peak, y, z),
        project(peak + 1200 - y, 1200, z),
      ];
      if (prev)
        for (let k = 0; k < 2; k++) {
          const vertices = [prev[k], row[k], row[k + 1], prev[k + 1]];
          const [a, b, d] = vertices;
          const area =
            (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
          if (area * side >= 0) continue;
          const light = Math.round(
            236 + 16 * ((k ? 1 : -1) * cy + side * sy * 0.45) + 4 * Math.sin(y),
          );
          faces.push({
            vertices,
            light,
            depth: vertices.reduce((s, p) => s + p[2], 0),
          });
        }
      prev = row;
    }
  }
  for (const { vertices, light } of faces.sort((a, b) => a.depth - b.depth)) {
    c.beginPath();
    for (const [x, y] of vertices) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = "rgb(" + [light, light, light] + ")";
    c.fill();
    c.stroke();
  }
}
