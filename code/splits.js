import SimplexNoise from "simplex-noise";
export const rule = "Partition the canvas into smaller coloured regions.";
export const parameter = {
  label: "Minimum partition",
  min: 25,
  max: 120,
  initial: 60,
};
export const physics = "Hydraulic pressure";
export const gesture = "Pull a piston along its track and release the spring.";
export default function draw({ touch, context, rng, time = 0, detail = 60 }) {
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
    var MIN_DIMENTION = detail;
    function split(x) {
      var r = x - MIN_DIMENTION * 2;
      var s = r * 0.1;
      var l1 = r < 0 ? x / 2 : MIN_DIMENTION + s;
      var l2 = r < 0 ? x / 2 : MIN_DIMENTION + (r - s);
      return [l1, l2];
    }
    let piston = 0;
    function divide(context, w, h, cols) {
      context.fillStyle = cols[Math.floor(random() * cols.length)];
      if (Math.floor(Math.min(w, h) - MIN_DIMENTION) / MIN_DIMENTION < 0.1) {
        context.save();
        if (p) {
          const at = touch.point(context);
          if (p.x >= at.x && p.x < at.x + w && p.y >= at.y && p.y < at.y + h) {
            const travel =
              Math.min(0.88, 0.16 + Math.abs(w > h ? p.dx / w : p.dy / h)) *
              p.strength;
            context.translate(w > h ? w * travel : 0, w > h ? 0 : h * travel);
            context.scale(w > h ? 1 - travel : 1, w > h ? 1 : 1 - travel);
          }
        }
        if (time) {
          const stroke = 0.22 * (1 - Math.cos(2.4 * time - piston++ * 0.62));
          if (w > h) context.translate(w * stroke, 0);
          else context.translate(0, h * stroke);
          context.scale(w > h ? 1 - stroke : 1, w > h ? 1 : 1 - stroke);
        }
        context.fillRect(5, 5, w - 10, h - 10);
        context.fillStyle = "#042A2B";
        context.beginPath();
        context.moveTo(w - 4, h - 4);
        context.lineTo(w - 19, h - 4);
        context.lineTo(w - 4, h - 19);
        context.fill();
        context.restore();
      } else {
        if (random() < 0.5) {
          var sp = split(w);
          divide(context, sp[0], h, cols);
          context.save();
          context.translate(sp[0], 0);
          divide(context, sp[1], h, cols);
          context.restore();
        } else {
          var sp = split(h);
          divide(context, w, sp[0], cols);
          context.save();
          context.translate(0, sp[0]);
          divide(context, w, sp[1], cols);
          context.restore();
        }
      }
    }
    context.fillStyle = "#042A2B";
    context.fillRect(0, 0, width, height);
    context.translate(10, 10);
    divide(context, width - 20, height - 20, [
      "#EF7B45",
      "#5EB1BF",
      "#CDEDF6",
      "#D84727",
    ]);
  }
}
