import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule =
  "Stack narrow facades at random offsets inside a common frame.";
export const physics = "Wind shear";
export const parameter = {
  label: "Floor spacing",
  min: 16,
  max: 52,
  initial: 30,
};
export const gesture = "Tap a lit window to shatter the glass.";
export default function draw({ touch, context, rng, time = 0, detail = 30 }) {
  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500,
    height = 500;
  {
    var border = 20;
    context.save();
    context.fillStyle = "#5c54a4";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "red";
    context.fillStyle = "#aaa";
    function drawBuilding(v) {
      context.save();
      const shear = time
        ? 0.045 * Math.sin(1.6 * time + v * 0.02) * (1 - v / 500)
        : 0;
      context.transform(1, 0, shear, 1, -height * shear, 0);
      var h = border + rng() * (width - border * 2);
      var w = 90 + v / 3;
      var g = detail + v / 6;
      context.fillStyle = tinycolor("#000")
        .lighten(Math.min(80 - (v / height) * 100, 30))
        .toString();
      context.beginPath();
      context.rect(h, v, w, height);
      context.fill();
      touch?.targets.push({ left: h, top: v, w, shear });
      var wndws = 3 + Math.floor(random() * 5);
      for (var x = 0; x < height / g; x++) {
        context.save();
        context.translate(h + g / 3, v + x * g + g / 3);
        var bw = w - (g / 3) * 2;
        var bh = (g / 3) * 2;
        context.beginPath();
        var clw = ["#fddfdf", "#fcf7de", "#f0defd"];
        for (var y = 0; y < wndws; y++) {
          context.fillStyle = clw[Math.floor(random() * clw.length)];
          context.beginPath();
          const left = (y * bw) / wndws + bw / 40,
            w = bw / wndws - bw / 20;
          const id = [v, x, y].join("-");
          touch?.targets.push({
            id,
            left: h + g / 3 + left,
            top: v + x * g + g / 3,
            w,
            h: bh,
            shear,
          });
          if (touch?.data[id]) {
            context.save();
            context.translate(left, 0);
            glass(context, touch.data[id], w, bh);
            context.restore();
          } else {
            context.rect(left, 0, w, bh);
            context.fill();
          }
        }
        context.restore();
      }
      context.restore();
    }
    if (touch)
      touch.pick = (u, v) => {
        if (Math.min(u, v, 500 - u, 500 - v) < 20) return;
        const t = touch.targets.findLast((t) => {
          const x = u - (v - 500) * t.shear - t.left;
          return x >= 0 && x < t.w && v >= t.top && v < t.top + (t.h ?? 500);
        });
        if (!t?.id || touch.data[t.id]) return;
        const pane = (touch.data[t.id] = {
          x: u - (v - 500) * t.shear - t.left,
          y: v - t.top,
          age: 0,
        });
        touch.run(t.id, (dt) => (pane.age += dt) < 1.6);
        return {};
      };
    drawBuilding(30);
    drawBuilding(170);
    drawBuilding(300);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// Radial fractures join the impact to irregular intervals on the frame.
// Thin splinters remain attached, larger triangles spin away under gravity.
function glass(c, p, w, h) {
  const tint = c.fillStyle;
  c.fillStyle = "#10111c";
  c.fillRect(0, 0, w, h);
  const rim = [
    [0, 0],
    [w * 0.31, 0],
    [w * 0.78, 0],
    [w, 0],
    [w, h * 0.27],
    [w, h * 0.81],
    [w, h],
    [w * 0.53, h],
    [w * 0.14, h],
    [0, h],
    [0, h * 0.58],
    [0, h * 0.21],
  ];
  for (let i = 0; i < rim.length; i++) {
    const [x, y] = rim[i],
      [a, b] = rim[(i + 1) % rim.length];
    const dx = (x + a) / 2 - p.x,
      dy = (y + b) / 2 - p.y;
    const f = 0.56 + 0.22 * Math.sin(i * 21 + p.x);
    c.fillStyle = tint;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.lineTo(p.x + dx * f, p.y + dy * f);
    c.fill();
    const t = Math.max(0, p.age - 0.065 - 0.015 * (i % 4));
    if (t > 1.4) continue;
    c.save();
    c.translate(p.x + dx * t * 4, p.y + (dy * 4 - 58) * t + 430 * t * t);
    c.rotate(t * (i % 2 ? 5 : -6));
    c.scale(Math.cos(t * (6 + i)), 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(x - p.x, y - p.y);
    c.lineTo(a - p.x, b - p.y);
    c.closePath();
    c.globalAlpha = 0.84;
    c.fill();
    c.strokeStyle = t ? "#fff" : "#536070";
    c.lineWidth = 0.65;
    c.stroke();
    c.restore();
  }
}
