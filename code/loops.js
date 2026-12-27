import SimplexNoise from "simplex-noise";
export const rule = "Connect horizontal strokes with a pair of circular turns.";
export const physics = "Pulse in a flexible pipe";
export const parameter = {
  label: "Elbow radius",
  min: 8,
  max: 40,
  initial: 20,
};
export const gesture = "Tap to send a bright bead through the bends.";
export default function draw({ touch, context, rng, time = 0, detail = 20 }) {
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
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "rgba(198,225,229,.2)";
    context.fillRect(0, 0, width, width);
    context.lineWidth = 10;
    var clrz = [
      "#ff0000",
      "#ffa500",
      "#008000",
      "#0000ff",
      "#4b0082",
      "#ee82ee",
    ];
    context.save();
    var center = [width / 2, width / 2];
    context.translate(center[0], center[1]);
    var ar = [];
    var ll = [];
    const segments = [];
    let distance = 0;
    for (var x = 0; x < 15; x++) {
      var l = 20 + random() * 80;
      var r = detail;
      if (time)
        context.lineWidth =
          8 + 6 * Math.pow((1 + Math.cos(time * 4 - x * 0.8)) / 2, 5);
      ll.push(l);
      context.strokeStyle = clrz[Math.floor(clrz.length * rng())];
      context.moveTo(0, 0);
      context.lineTo(l, 0);
      context.stroke();
      context.strokeStyle = clrz[Math.floor(clrz.length * random())];
      const up = random() > 0.5;
      if (p) {
        segments.push({
          start: distance,
          l,
          r,
          dir: up ? -1 : 1,
          matrix: context.getTransform(),
          point: touch.point(context, l / 2, 0),
        });
        distance += l + (r * Math.PI) / 2;
      }
      if (up) {
        context.beginPath();
        context.arc(l, 0 - r, r, Math.PI * 2, Math.PI / 2, false);
        context.stroke();
        var cx = l + r;
        var cy = 0 - r;
        center[0] = center[0] + cx;
        center[1] = center[1] + cy;
        context.translate(cx, cy);
        context.rotate(Math.PI * 2 - Math.PI / 2);
        ar.push(1);
      } else {
        context.beginPath();
        context.arc(l, r, r, -Math.PI / 2, 0, false);
        context.stroke();
        var cx = l + r;
        var cy = r;
        center[0] = center[0] - cx;
        center[1] = center[1] - cy;
        context.translate(l + r, r);
        context.rotate(Math.PI * 2 + Math.PI / 2);
        ar.push(0);
      }
    }
    if (p) {
      const near = (s) => Math.hypot(s.point.x - p.x, s.point.y - p.y);
      const first = segments.reduce((a, b) => (near(a) < near(b) ? a : b));
      for (let j = 9; j >= 0; j--) {
        const position =
          (first.start + first.l / 2 + 420 * p.age - j * 6 + distance) %
          distance;
        const s = segments.findLast((s) => s.start <= position);
        const d = position - s.start,
          angle = Math.max(0, d - s.l) / s.r;
        context.setTransform(s.matrix);
        context.beginPath();
        context.arc(
          Math.min(s.l, d) + s.r * Math.sin(angle),
          s.dir * s.r * (1 - Math.cos(angle)),
          8 - j * 0.65,
          0,
          7,
        );
        context.fillStyle = j ? "#ffe268" : "#131619";
        context.fill();
      }
    }
    context.restore();
    context.save();
    context.translate(center[0], center[1]);
    var clrz = [
      "#ff0000",
      "#ffa500",
      "#008000",
      "#0000ff",
      "#4b0082",
      "#ee82ee",
    ];

    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
