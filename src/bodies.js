// Resolve contacts in elliptical coordinates so shallow pads can pass
// above each other while chairs collide equally in either direction.
export function bodies(touch, water = false) {
  const list = (touch.data.list ??= []);
  const walls = [];
  let index = 0;
  function contain(b) {
    const r = water ? 20 : 0;
    b.x = Math.max(r + b.w * 0.55, Math.min(500 - r - b.w * 0.55, b.x));
    b.y = Math.max((water ? 167 : 0) + b.h, Math.min(500 - r - b.h, b.y));
    for (const [x, y, w, h] of walls) {
      const dx = b.x - Math.max(x, Math.min(x + w, b.x)),
        dy = b.y - Math.max(y, Math.min(y + h, b.y));
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < b.w) {
        b.x += dx * (b.w / d - 1);
        b.y += dy * (b.w / d - 1);
      }
    }
  }
  function resolve(held) {
    for (let pass = 0; pass < 5; pass++) {
      for (const a of list) {
        if (!a.active) continue;
        contain(a);
        for (const b of list) {
          if (a === b || b.hidden) continue;
          const w = a.w + b.w,
            h = a.h + b.h;
          const dx = (b.x - a.x) / w,
            dy = (b.y - a.y) / h;
          const d = Math.hypot(dx, dy);
          if (d >= 1 || d === 0) continue;
          b.active = true;
          const k = a === held ? 1 : b === held ? 0 : 0.5;
          const nx = dx / d,
            ny = dy / d;
          const impulse =
            Math.max(0, ((a.vx - b.vx) * nx) / w + ((a.vy - b.vy) * ny) / h) *
            (water ? 1.36 : 1);
          for (const [body, f] of [
            [a, k - 1],
            [b, k],
          ]) {
            body.x += f * nx * w * (1 - d);
            body.y += f * ny * h * (1 - d);
            body.vx += f * nx * w * impulse;
            body.vy += f * ny * h * impulse;
          }
        }
      }
    }
  }
  touch.pick = (x, y) => {
    const b = list.findLast(
      (o) =>
        !o.hidden &&
        Math.hypot((x - o.px) / (o.w + 3), (y - o.py) / (o.h + 5)) <= 1,
    );
    if (!b) return;
    b.active = true;
    const ox = b.x,
      oy = b.y;
    let last = performance.now();
    function drift(held) {
      touch.run("drift", (dt) => {
        let moving = false;
        for (const o of list)
          if (o.active && o !== held) {
            const drag = Math.exp(-(water ? 1.9 : 10) * dt);
            o.vx *= drag;
            o.vy *= drag;
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            moving ||= Math.hypot(o.vx, o.vy) > 0.6;
          }
        resolve(held);
        return moving;
      });
    }
    b.vx = b.vy = 0;
    drift(b);
    return {
      move(u, v) {
        const dt = Math.max(0.016, (performance.now() - last) / 1000);
        last = performance.now();
        const dx = ox + u - x - b.x,
          dy = oy + v - y - b.y;
        const steps = Math.ceil(Math.hypot(dx, dy) / 3);
        const speed = Math.max(dt, Math.hypot(dx, dy) / (water ? 156 : 90));
        b.vx = dx / speed;
        b.vy = dy / speed;
        for (let i = 0; i < steps; i++) {
          b.x += dx / steps;
          b.y += dy / steps;
          resolve(b);
        }
        drift(b);
      },
      end() {
        if (!water || performance.now() - last > 100) b.vx = b.vy = 0;
        drift(null);
      },
    };
  };
  return {
    walls,
    place(c, x, y, w, h) {
      const b = (list[index++] ??= {
        x,
        y,
        w,
        h,
        vx: 0,
        vy: 0,
        hidden: y > 500 + h,
      });
      c.translate(b.x - x, b.y - y);
      const p = touch.point(c);
      b.px = p.x;
      b.py = p.y;
    },
  };
}
