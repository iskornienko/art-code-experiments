import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
import math from "../src/vector.js";
export const rule = "Cut the tips off a broken ridge using unit vectors.";
export const physics = "Parallax through the foothills";
export const parameter = {
  label: "Peak variation",
  min: 0,
  max: 80,
  initial: 30,
};
export const gesture = "Pull upward to raise a fault through the foothills.";
export default function draw({ touch, context, rng, time = 0, detail = 30 }) {
  let z;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    function drawMount(h, l, variance, peakVar) {
      context.beginPath();
      context.moveTo(0, 100);
      context.lineTo(0, 0);
      for (var x = 0; x < 50; x++) {
        var v = -1 * h + variance * random() * h;
        if (p) {
          const summit = touch.point(context, x * l, v);
          v +=
            p.strength *
            (p.dy - 38) *
            Math.exp(-(((summit.x - p.x) / 115) ** 2));
        }
        if (x % 2 == 0 && x != 0) {
          var p1 = [(x - 1) * l, 0];
          var p2 = [x * l, v];
          var p3 = [(x + 1) * l, 0];
          var u = math.divide(
            math.subtract(p1, p2),
            math.norm(math.subtract(p1, p2)),
          );
          var np = math.add(
            p2,
            math.multiply(10 + peakVar * Math.abs(random()), u),
          );
          var u2 = math.divide(
            math.subtract(p3, p2),
            math.norm(math.subtract(p3, p2)),
          );
          var np2 = math.add(
            p2,
            math.multiply(10 + peakVar * Math.abs(random()), u2),
          );
          context.lineTo(np[0], np[1]);
          context.lineTo(p2[0], p2[1] + 10 + peakVar * Math.abs(random()));
          context.lineTo(np2[0], np2[1]);
        } else {
          context.lineTo(x * l, x % 2 == 0 ? v : 0);
        }
      }
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.fillStyle = "white";
    context.strokeStyle = "white";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "grey";
    var h = 150;
    var l = 150;
    var variance = 0.3;
    var peakVar = detail;
    var c = ["#97F9F9", "#A4DEF9", "#C1E0F7", "#CFBAE1", "#C59FC9"];
    c = ["#F2F6D0", "#D0E1D4", "#D9D2B6", "#E4BE9E", "#71697A"];
    for (var x = 9; x < 25; x++) {
      context.save();
      var offset = (x % 2 ? -1 * l : 0) + Math.abs(random()) * -1 * 100;
      context.translate(
        offset - (time ? 2.5 * (x - 8) * (1 - Math.cos(time * 0.6)) : 0),
        x * 25,
      );
      z = ((14 - x) / 20) * 100;
      z = z < 0 ? 0 : z;
      context.fillStyle = tinycolor(
        c[Math.floor(Math.abs(random()) * c.length)],
      )
        .lighten(z)
        .toString();
      drawMount(
        h - (x - 9) * 0.04 * h,
        l - (x - 9) * 0.02 * l,
        variance,
        peakVar,
      );
      context.restore();
    }
    ("#63D471", "#63A46C", "#6A7152", "#233329");
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
