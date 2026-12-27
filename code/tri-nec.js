import SimplexNoise from "simplex-noise";
export const rule = "Turn the necklace study into angular pendants.";
export const physics = "Orbital drift";
export const parameter = {
  label: "Pendant span",
  min: 8,
  max: 44,
  initial: 30,
};
export const gesture = "Spin a ring of triangles like a flywheel.";
export default function draw({ touch, context, rng, time = 0, detail = 30 }) {
  let y;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  if (touch)
    touch.pick = (x, y) => {
      const ring = (touch.data.ring = { x, y, angle: 0 });
      touch.tasks.delete("spin");
      return {
        move(u, v) {
          ring.angle = (u - x) * 0.002 - (v - y) * 0.009;
        },
        end() {
          let velocity = ring.angle * 2;
          touch.run("spin", (dt) => {
            velocity *= Math.exp(-2.8 * dt);
            ring.angle += velocity * dt;
            return Math.abs(velocity) > 0.001;
          });
        },
      };
    };
  const p = touch?.data.ring;
  const width = 500,
    height = 500;
  {
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "black";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width, width / 2);
    var rr = [];
    var dd = [];
    var b = 40;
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
      var z = ["rgba(229,228,39,", "rgba(0,128,65,"];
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
          if (time) context.rotate(time * 0.3 * (100 / dd[a]) ** 1.5);
          if (p) {
            const f = Math.exp(
              -(((dd[a] - Math.hypot(p.x - 500, p.y - 250)) / 46) ** 2),
            );
            context.rotate(f * p.angle);
          }
          context.translate(x, y);
          context.rotate(theta + Math.PI * 3);
          context.beginPath();
          context.fillStyle = c + (width - dd[a] + 30) / width + ")";
          context.moveTo(0, 1 - rr[a]);
          context.lineTo(0, rr[a]);
          context.lineTo(rr[a], 0);
          context.fill();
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
