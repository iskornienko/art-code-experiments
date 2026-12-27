import SimplexNoise from "simplex-noise";
export const rule =
  "Repeat one off-centre junction across a five-by-five grid.";
export const physics = "Elastic lattice";
export const parameter = {
  label: "Cells per side",
  min: 3,
  max: 16,
  initial: 5,
};
export const gesture = "Tug a knot to stretch its four connecting threads.";
export default function draw({ touch, context, rng, time = 0, detail = 5 }) {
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
    var numSquares = detail;
    var border = 20;
    context.lineWidth = 4;
    var squareWidth = (width - border * 2) / numSquares;
    var hInt = random() * squareWidth;
    var vInt = random() * squareWidth;
    var xP = random() * squareWidth;
    var yP = random() * squareWidth;
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        context.save();
        context.translate(y * squareWidth + 20, x * squareWidth + 20);
        const baseX = xP,
          baseY = yP;
        if (time) {
          xP = squareWidth * (0.5 + 0.36 * Math.sin(time * 2 + x * 0.8));
          yP = squareWidth * (0.5 + 0.36 * Math.cos(time * 1.6 + y * 0.8));
        }
        if (
          p &&
          Math.floor((p.x - 20) / squareWidth) === y &&
          Math.floor((p.y - 20) / squareWidth) === x
        ) {
          xP += (p.x + p.dx - 20 - y * squareWidth - xP) * p.strength;
          yP += (p.y + p.dy - 20 - x * squareWidth - yP) * p.strength;
        }
        context.beginPath();
        context.moveTo(vInt, 0);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(vInt, squareWidth);
        context.stroke();
        context.beginPath();
        context.moveTo(0, hInt);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(squareWidth, hInt);
        context.stroke();
        xP = baseX;
        yP = baseY;
        context.restore();
      }
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
