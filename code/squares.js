import SimplexNoise from "simplex-noise";
export const rule = "Halve the width of each successive ring of eyes.";
export const parameter = { label: "Eye size", min: 90, max: 230, initial: 180 };
export const physics = "Magnetic attraction";
export const gesture = "Lead the eyes with your fingertip.";
export default function draw({ touch, context, rng, time = 0, detail = 180 }) {
  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741",
    ];
    function drawEye(x, y, h, w) {
      var margin = h / 8;
      context.save();
      context.translate(x + margin, y + margin);
      context.fillStyle = "#fff";
      context.beginPath();
      context.rect(0, 0, h - margin * 2, w - margin * 2);
      context.fill();
      context.stroke();
      context.save();
      var r = margin + margin * 0.7;
      var c = margin + margin * 0.7;
      if (time) {
        const point = context.getTransform();
        const unit = Math.hypot(point.a, point.b);
        const dx =
            (context.canvas.width / 2 - point.e) / unit +
            118 * Math.cos(time * 1.4),
          dy =
            (context.canvas.height / 2 - point.f) / unit + 145 * Math.sin(time);
        const length = Math.hypot(dx, dy) + 12;
        r += (margin * 1.3 * dx) / length;
        c += (margin * 1.3 * dy) / length;
      }
      if (p) {
        const center = touch.point(context, margin * 3, margin * 3);
        const dx = p.x + p.dx - center.x,
          dy = p.y + p.dy - center.y;
        const scale = (margin * 1.55) / (Math.hypot(dx, dy) + 6);
        r += (margin * 1.7 + dx * scale - r) * p.strength;
        c += (margin * 1.7 + dy * scale - c) * p.strength;
      }
      context.translate(r, c);
      context.fillStyle = clr[Math.floor(clr.length * random())];
      context.beginPath();
      context.rect(0, 0, h - margin * 5.5, w - margin * 5.5);
      context.fill();
      context.stroke();
      context.fillStyle = "#000";
      context.beginPath();
      context.rect(margin - margin / 4, margin - margin / 4, margin, margin);
      context.fill();
      context.restore();
      context.restore();
    }
    var initSize = detail;
    context.fillStyle = "#E0AC69";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.beginPath();
    context.rect(0, 0, width, height);
    context.fill();
    context.save();
    context.translate(width / 2, width / 2);
    drawEye(1 - initSize / 2, 1 - initSize / 2, initSize, initSize);
    initSize = initSize / 2;
    context.save();
    context.translate(1 - initSize * 2, 1 - initSize * 2);
    for (var x = 0; x < 4; x++) {
      drawEye(0, x * initSize, initSize, initSize);
      drawEye(x * initSize, 0, initSize, initSize);
      drawEye(3 * initSize, x * initSize, initSize, initSize);
      drawEye(x * initSize, 3 * initSize, initSize, initSize);
    }
    context.restore();
    initSize = initSize / 2;
    context.save();
    context.translate(1 - initSize * 5, 1 - initSize * 5);
    for (var x = 0; x < 10; x++) {
      drawEye(0, x * initSize, initSize, initSize);
      drawEye(x * initSize, 0, initSize, initSize);
      drawEye(9 * initSize, x * initSize, initSize, initSize);
      drawEye(x * initSize, 9 * initSize, initSize, initSize);
    }
    context.restore();
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
