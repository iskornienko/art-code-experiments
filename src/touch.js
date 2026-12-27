// Input and simulation live in the print's 500-unit coordinates. Rebuild
// pickers from the last displayed frame so moving targets stay under the cursor.
export class Touch {
  data = {};
  tasks = new Map();
  frame(context) {
    this.inverse = context.getTransform().inverse();
    this.targets = [];
    this.pick = null;
  }
  point(context, x = 0, y = 0) {
    return this.inverse.transformPoint(
      context.getTransform().transformPoint({ x, y }),
    );
  }
  run(key, step) {
    this.tasks.set(key, step);
  }
  advance(dt) {
    // Substep constraints and contacts even on a slow display.
    const n = Math.ceil(dt * 120);
    for (let i = 0; i < n; i++)
      for (const [key, step] of this.tasks)
        if (!step(dt / n)) this.tasks.delete(key);
  }
  // Damped release shared by the elastic studies. Each sketch maps the
  // pressure and displacement into its own geometry.
  press(x, y) {
    if (this.pick) return this.pick(x, y);
    const p = (this.pull = {
      x,
      y,
      dx: 0,
      dy: 0,
      strength: 1,
      age: 0,
      held: true,
    });
    this.run("pull", (dt) => {
      p.age += dt;
      if (p.held) return true;
      p.release += dt;
      p.strength = Math.exp(-4 * p.release) * Math.cos(10 * p.release);
      if (p.release < 1.8) return true;
      this.pull = null;
    });
    return {
      move: (a, b) => {
        p.dx = a - x;
        p.dy = b - y;
      },
      end: () => {
        p.release = 0;
        p.held = false;
      },
    };
  }
}
export function bind(canvas, getTouch, wake) {
  let active;
  function coords(e) {
    const box = canvas.getBoundingClientRect();
    const p = getTouch().inverse.transformPoint({
      x: ((e.clientX - box.left) * canvas.width) / box.width,
      y: ((e.clientY - box.top) * canvas.height) / box.height,
    });
    return [p.x, p.y];
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || active) return;
    const [x, y] = coords(e);
    if (x < 0 || x > 500 || y < 0 || y > 500) return;
    const touch = getTouch(),
      drag = touch.press(x, y);
    if (!drag) return;
    active = { touch, drag, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    wake();
  };
  canvas.onpointermove = (e) => {
    if (active?.id !== e.pointerId || active.touch !== getTouch()) return;
    active.drag.move?.(...coords(e));
    wake();
  };
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      (e) => {
        if (active?.id !== e.pointerId) return;
        if (active.touch === getTouch()) {
          active.drag.end?.();
          wake();
        }
        active = null;
      };
}
