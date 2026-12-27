import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule =
  "Vary the weight and colour of six-sided outlines around a common centre.";
export const physics = "Resonant shells";
export const parameter = { label: "Shell count", min: 5, max: 50, initial: 32 };
export const gesture = "Twist the shells and release the torsion.";
export default function draw({ touch, context, rng, time = 0, detail = 32 }) {
  let wD, hD;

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
    function dT(context, w, h) {
      context.beginPath();
      context.moveTo(0, 0 - h / 2);
      context.lineTo(w / 2, 0 - h / 2 + w / 2);
      context.lineTo(w / 2, 0 + h / 2 - w / 2);
      context.lineTo(0, 0 + h / 2);
      context.lineTo(0 - w / 2, 0 + h / 2 - w / 2);
      context.lineTo(0 - w / 2, 0 - h / 2 + w / 2);
      context.closePath();
      if (random() > 1) {
        context.fillStyle = "rgba(32, 45, 21,.2)";
        context.fill();
      } else {
        context.lineWidth = 10 * Math.abs(random());
        if (context.lineWidth <= 1) context.lineWidth = 1;
        context.stroke();
      }
    }
    var border = 20;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width / 2);
    var w = 20;
    var h = 80;
    var c = ["rgb(188,11,45)", "rgb(0,38,99)"];
    w = 40 + random() * 30;
    h = 60 + random() * 30;
    for (var x = 0; x < detail; x++) {
      wD = 1 + 0.8 * x + random() * 0.9;
      hD = 1 + 0.3 * x + random() * 0.9;
      context.strokeStyle = tinycolor(
        c[Math.floor(c.length * Math.abs(random()))],
      )
        .lighten((x / 35) * 100)
        .toString();
      const compression = time ? 1 + 0.18 * Math.sin(3 * time - x * 0.47) : 1;
      if (p) {
        context.save();
        context.rotate(
          (0.38 + (p.dx - p.dy) * 0.012) * Math.exp(-x / 12) * p.strength,
        );
      }
      dT(context, w * wD * compression, (h * hD) / compression);
      if (p) context.restore();
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
