import SimplexNoise from "simplex-noise";
import tinycolor from "tinycolor2";
export const rule =
  "Pick a fresh junction inside every tile while keeping edge connections aligned.";
export const physics = "Vibrating junctions";
export const parameter = { label: "Node radius", min: 1, max: 9, initial: 5 };
export const gesture =
  "Tap the mesh to send a shock through its coloured knots.";
export default function draw({ touch, context, rng, time = 0, detail = 5 }) {
  let circleRad, squareSize, color, d;

  const noise = (next) => new SimplexNoise(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741",
    ];
    var numSquares = 20;
    var border = 20;
    context.lineWidth = 2;
    circleRad = detail;
    squareSize = 5;
    var squareWidth = (width - border * 2) / numSquares;
    var hInt = random() * squareWidth;
    var vInt = random() * squareWidth;
    var squarz = [];
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        var xP = random() * squareWidth;
        var yP = random() * squareWidth;
        var offX = x * squareWidth + 20;
        var offY = y * squareWidth + 20;
        context.save();
        context.translate(offY, offX);
        if (time) {
          const mode =
            Math.sin((Math.PI * x) / numSquares) *
            Math.sin((Math.PI * y) / numSquares);
          xP += 7 * mode * Math.sin(5 * time);
          yP += 7 * mode * Math.cos(4 * time);
        }
        if (p) {
          const dx = offY + xP - p.x - p.dx,
            dy = offX + yP - p.y - p.dy;
          const r = Math.hypot(dx, dy);
          const f =
            (22 *
              Math.cos(r * 0.04 - p.age * 12) *
              Math.exp(-(((r - 270 * (p.age % 2)) / 74) ** 2))) /
            (r + 2);
          xP += dx * f;
          yP += dy * f;
        }
        color = clr[Math.floor(clr.length * random())];
        context.fillStyle = color;
        context.strokeStyle = tinycolor(color).lighten(10).toString();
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
        context.beginPath();
        context.arc(xP, yP, circleRad, 0, Math.PI * 2);
        context.fill();
        squarz.push([offX + vInt, offY + 0]);
        squarz.push([offX + squareWidth, offY + hInt]);
        context.restore();
      }
    }
    for (var x = 0; x < squarz.length; x++) {
      d = Math.sqrt(
        Math.pow(width / 2 - squarz[x][0] - squareSize / 2, 2) +
          Math.pow(width / 2 - squarz[x][1] - squareSize / 2, 2),
      );
      context.fillStyle = tinycolor("#000")
        .lighten((250 * d) / width / 2)
        .toString();
      context.fillRect(
        squarz[x][0] - squareSize / 2,
        squarz[x][1] - squareSize / 2,
        squareSize,
        squareSize,
      );
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
