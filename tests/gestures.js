import assert from "node:assert/strict";

// Points are in the same 500-unit coordinate system as the drawing modules.
export async function gestures(page) {
  const results = await page.evaluate(() => {
    // Drive both the reference and interacted frames at identical timestamps.
    const pending = new Map();
    let id = 0;
    const original = window.requestAnimationFrame,
      cancel = window.cancelAnimationFrame;
    window.requestAnimationFrame = (fn) => {
      pending.set(++id, fn);
      return id;
    };
    window.cancelAnimationFrame = (i) => pending.delete(i);
    const canvas = document.querySelector("#print"),
      physics = document.querySelector("[name=physics]");
    const samples = {
      buildings: [140, 350],
      cranes: [153, 180],
      dandylion: [262, 127],
      lilly: [275, 440, 100, 373],
      office: [146, 70, 146, 145],
      "image-process": [135, 200, 135, 75],
      "vase-pollen": [260, 250],
      palm: [235, 330],
      plots: [150, 215],
      "clip-squares": [248, 250],
      wavy: [250, 250],
    };
    const results = [];
    for (const button of document.querySelectorAll("nav button")) {
      const name = button.value;
      const [x, y, u = x + 80, v = y - 45] = samples[name] || [245, 250];
      let step = 0;
      const tick = () => {
        step++;
        const callbacks = [...pending.values()];
        pending.clear();
        for (const fn of callbacks) fn(1e8 + step * 100);
      };
      for (const on of [false, true]) {
        function start() {
          step = 0;
          button.click();
          if (on) physics.click();
        }
        start();
        tick();
        tick();
        const before = canvas.toDataURL();
        start();
        const rect = canvas.getBoundingClientRect();
        function pointer(type, a, b) {
          canvas.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 1,
              isPrimary: true,
              clientX: rect.left + (rect.width * a) / 500,
              clientY: rect.top + (rect.height * b) / 500,
            }),
          );
        }
        // Synthetic events have no platform pointer to capture.
        canvas.setPointerCapture = () => {};
        pointer("pointerdown", x, y);
        pointer("pointermove", u, v);
        tick();
        tick();
        if (before === canvas.toDataURL())
          results.push(name + " physics=" + on);
        pointer("pointerup", u, v);
        tick();
        delete canvas.setPointerCapture;
      }
    }
    document.querySelector("#reset").click();
    window.requestAnimationFrame = original;
    window.cancelAnimationFrame = cancel;
    return results;
  });
  assert.deepEqual(results, []);
}
