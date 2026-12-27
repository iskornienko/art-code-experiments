export const rule =
  "Brace each mast with alternating diagonals. Longer cables make slower pendulums.";
export const parameter = {
  label: "Cable length",
  min: 50,
  max: 185,
  initial: 115,
};
export const physics = "Suspended loads";
export const gesture =
  "Grab a load, lift it to slacken the cable, then let go.";
export default function draw({
  touch,
  context: c,
  rng,
  time = 0,
  detail = 115,
}) {
  c.fillStyle = "#7dabda";
  c.fillRect(0, 0, 500, 500);
  c.strokeStyle = "#15242e";
  c.lineWidth = 2;
  function truss(length, width) {
    c.beginPath();
    c.rect(0, 0, length, width);
    c.moveTo(0, 0);
    const count = Math.ceil(length / width);
    for (let i = 1; i <= count; i++)
      c.lineTo((length * i) / count, (i % 2) * width);
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = 70 + 165 * i,
      top = 64 + i * 72 + rng() * 45;
    c.save();
    c.translate(x, top);
    c.rotate(Math.PI / 2);
    truss(500 - top, 18);
    c.restore();
    c.save();
    c.translate(x - 54, top - 16);
    truss(179, 16);
    c.restore();
    c.beginPath();
    c.moveTo(x - 54, top - 16);
    c.lineTo(x - 10, top - 55);
    c.lineTo(x + 125, top - 16);
    c.stroke();
    c.fillStyle = "#15242e";
    c.fillRect(x - 55, top - 16, 27, 24);
    const length = detail * (0.68 + rng() * 0.5);
    // Small-angle pendulum, in canvas units per second squared.
    const angle = time
      ? 0.22 * Math.sin(time * Math.sqrt(680 / length) + i)
      : 0;
    let hook = x + 83 + length * Math.sin(angle),
      y = top + length * Math.cos(angle);
    const anchor = x + 83;
    const body = touch?.data[i];
    if (body) {
      const blend =
        time && body.age ? Math.max(0, Math.min(1, (body.age - 2) / 4)) : 0;
      const theta = Math.atan2(body.x, body.y) * (1 - blend) + angle * blend;
      const radius = Math.hypot(body.x, body.y);
      hook = anchor + radius * Math.sin(theta);
      y = top + radius * Math.cos(theta);
    }
    touch?.targets.push({ i, anchor, top, hook, y, length });
    c.beginPath();
    c.moveTo(anchor, top);
    const slack = length - Math.hypot(hook - anchor, y - top);
    if (slack > 0.1)
      c.quadraticCurveTo(
        (anchor + hook) / 2 + Math.sqrt(slack * length) * 0.5,
        (top + y) / 2 + Math.sqrt(slack * length),
        hook,
        y,
      );
    else c.lineTo(hook, y);
    c.stroke();
    c.fillStyle = ["#f8cb48", "#f8653f", "#f1faf5"][i];
    c.fillRect(hook - 19, y, 38, 27);
    c.strokeRect(hook - 19, y, 38, 27);
  }
  if (touch)
    touch.pick = (x, y) => {
      const t = touch.targets.findLast(
        (t) => Math.abs(t.hook - x) < 22 && y >= t.y - 4 && y <= t.y + 31,
      );
      if (!t) return;
      const { anchor, top, hook, length, i } = t;
      const b = (touch.data[i] = {
        x: hook - anchor,
        y: t.y - top,
        vx: 0,
        vy: 0,
      });
      touch.tasks.delete(i);
      let last = performance.now();
      function constrain() {
        const d = Math.hypot(b.x, b.y);
        if (d <= length) return;
        const nx = b.x / d,
          ny = b.y / d;
        b.x = nx * length;
        b.y = ny * length;
        const out = Math.max(0, b.vx * nx + b.vy * ny);
        b.vx -= out * nx;
        b.vy -= out * ny;
      }
      return {
        move(u, v) {
          const dt = Math.max(0.016, (performance.now() - last) / 1000);
          last = performance.now();
          const ox = b.x,
            oy = b.y;
          b.x = hook - anchor + u - x;
          b.y = t.y - top + v - y;
          constrain();
          b.vx = Math.max(-340, Math.min(340, (b.x - ox) / dt));
          b.vy = Math.max(-340, Math.min(340, (b.y - oy) / dt));
        },
        end() {
          if (performance.now() - last > 90) b.vx = b.vy = 0;
          b.age = 0;
          touch.run(i, (dt) => {
            b.age += dt;
            b.vy += 680 * dt;
            b.vx *= Math.exp(-0.82 * dt);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            constrain();
            if (
              b.age > 6 &&
              Math.abs(b.x) + Math.abs(b.vx) + Math.abs(length - b.y) < 0.4
            ) {
              delete touch.data[i];
              return false;
            }
            return true;
          });
        },
      };
    };
  c.strokeStyle = "#3c3c3b";
  c.lineWidth = 20;
  c.strokeRect(10, 10, 480, 480);
}
