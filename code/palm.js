import SimplexNoise from "simplex-noise";
export const rule = "Rotate fine strokes along the length of a frond.";
export default function draw({ context, rng }) {
  let x;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500,
    height = 500;
  {
    function drawLeaf() {
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, 220);
      context.stroke();
      for (x = 0; x < 22; x++) {
        context.save();
        context.translate(0, x * 10);
        var len = 100 - x * 4 - random() * 8;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(Math.sin(leafAngle) * len, Math.cos(leafAngle) * len);
        context.stroke();
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(
          -1 * Math.sin(leafAngle) * len,
          Math.cos(leafAngle) * len,
        );
        context.stroke();
        context.restore();
      }
    }
    var leafAngle = Math.PI / 8;

    context.fillStyle = "white";
    context.beginPath();
    context.rect(0, 0, width, height);
    context.fill();
    context.save();
    context.translate(width / 2, width / 2);
    for (var i = 0; i < 15; i++) {
      context.save();
      var ang = Math.PI * 2 * rng();
      if (ang > (90 * Math.PI) / 180 && ang < (270 * Math.PI) / 180)
        context.strokeStyle = "#7cb06d";
      else context.strokeStyle = "#eed88b";
      context.rotate(ang);
      drawLeaf();
      context.restore();
    }
    context.rotate(ang);
    drawLeaf();
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
