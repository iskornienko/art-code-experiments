import SimplexNoise from "simplex-noise";
export const rule = "Draw successive lines towards shifting targets.";
export const parameter = { label: "Line count", min: 5, max: 80, initial: 20 };
export default function draw({ context, rng, detail = 20 }) {
  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const width = 500,
    height = 500;
  {
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);

    for (var y = 1; y < detail; y++) {
      var target = y * (width / detail);
      var yLoc = target;
      context.beginPath();
      context.moveTo(0, yLoc);
      var first = true;
      context.strokeStyle = "#666";
      for (var x = 0; x < width; x++) {
        if (
          Math.sqrt(
            Math.pow(x - width / 2, 2) + Math.pow(target - width / 2, 2),
          ) > 155
        ) {
          if (!first) {
            context.stroke();
            context.lineWidth = 1;
            context.strokeStyle = "#666";
            context.beginPath();
            context.moveTo(x, yLoc);
            first = true;
          }
          context.lineTo(x, target);
          continue;
        }
        if (first) {
          context.stroke();
          context.strokeStyle = "red";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(x, yLoc);
        }
        first = false;
        yLoc += random() * (((width - target) / width) * 10);
        if (Math.abs((yLoc - target) / target) > 0.01) {
          yLoc += yLoc > target ? -1 : 1;
        }
        if (x - width) {
          yLoc += yLoc > target ? -1 : 1;
        }
        context.lineTo(x, yLoc);
      }
      context.stroke();
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
