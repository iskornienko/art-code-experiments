import SimplexNoise from "simplex-noise";
export const rule = "Connect horizontal strokes with a pair of circular turns.";
export const physics = "Pulse in a flexible pipe";
export const parameter = {
  label: "Elbow radius",
  min: 8,
  max: 40,
  initial: 20,
};
export default function draw({ context, rng, time = 0, detail = 20 }) {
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
      if (random() > 0.5) {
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
