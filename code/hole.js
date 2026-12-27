import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule =
  "Lighten tilted tiles as their distance to the centre falls.";
export const physics = "Radial pressure wave";
export const parameter = {
  label: "Field radius",
  min: 80,
  max: 340,
  initial: 200,
};
export const gesture = "Drag a gravity well through the tiles.";
export default function draw({ touch, context, rng, time = 0, detail = 200 }) {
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
    context.save();
    context.translate(20, 20);
    var pxD = 40;
    var ar = [];
    for (var y = 0; y < height / pxD; y++) {
      var br = [];
      for (var x = 0; x < width / pxD; x++) {
        var pix = [111, 78, 2];
        br.push("rgb(" + pix[0] + "," + pix[1] + "," + pix[2] + ")");
      }
      ar.push(br);
    }
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    for (var y = 0; y < ar.length; y++) {
      for (var x = 0; x < ar[y].length; x++) {
        var xPos = x * pxD + pxD / 2;
        var yPos = y * pxD + pxD / 2;
        var padding = 0;
        var d = Math.sqrt(
          Math.pow(xPos + pxD - width / 2, 2) +
            Math.pow(yPos + pxD - width / 2, 2),
        );
        var w = detail;
        var s = 25;
        if (d > w) {
          d = w;
        }
        var c = tinycolor("#000");
        context.fillStyle = c.lighten(((w - d) / w) * 100).toString();
        context.save();
        context.translate(
          xPos + ((w - d) / w) * random() * s,
          yPos + ((w - d) / w) * random() * s,
        );
        if (p) {
          const dx = p.x + p.dx - xPos - 20,
            dy = p.y + p.dy - yPos - 20;
          const f = p.strength * Math.exp(-(dx * dx + dy * dy) / 24000);
          context.translate(dx * f * 0.83, dy * f * 0.83);
          context.scale(1 - 0.68 * f, 1 - 0.68 * f);
        }
        if (time)
          context.rotate(0.52 * Math.sin(d * 0.06 - time * 4) * (1 - d / w));
        if (d < w) {
          context.rotate(Math.PI * 2 + ((w - d) / w) * Math.PI * random());
        }
        context.fillRect(
          0 - pxD / 2 + padding,
          0 - pxD / 2 + padding,
          pxD - padding * 2,
          pxD - padding * 2,
        );
        context.restore();
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
