import SimplexNoise from "simplex-noise";
export const rule =
  "Repeat one off-centre junction across a five-by-five grid.";
export default function draw({ context, rng }) {
  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500,
    height = 500;
  {
    var numSquares = 5;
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
