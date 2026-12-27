import SimplexNoise from "simplex-noise";
export const rule = "Clip circles, squares and triangles to individual tiles.";
export const physics = "Gravity and rebound";
export const parameter = {
  label: "Tiles per side",
  min: 2,
  max: 14,
  initial: 5,
};
export const gesture = "Press a tile to flip it and set off a domino wave.";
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
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741",
    ];
    var numSquares = detail;
    var border = 20;
    context.lineWidth = 4;
    var squareWidth = (width - border * 2) / numSquares;
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        context.save();
        context.translate(x * squareWidth + border, y * squareWidth + border);
        let region = new Path2D();
        region.rect(0, 0, squareWidth, squareWidth);
        context.clip(region);
        if (p) {
          const delay =
            0.09 *
            (Math.abs(x - Math.floor((p.x - 20) / squareWidth)) +
              Math.abs(y - Math.floor((p.y - 20) / squareWidth)));
          const phase = Math.max(0, Math.min(1, (p.age - delay) * 2.5));
          if (phase > 0 && phase < 1) {
            context.translate(squareWidth / 2, 0);
            context.scale(Math.cos(phase * Math.PI * 2), 1);
            context.translate(-squareWidth / 2, 0);
          }
        }
        if (time) {
          const phase = (time * 0.75 + x * 0.17 + y * 0.23) % 1;
          const rise = 4 * phase * (1 - phase);
          context.translate(squareWidth * 0.15, squareWidth * 0.3 * (1 - rise));
          context.scale(0.7, 0.7);
        }
        context.fillStyle = clr[Math.floor(clr.length * random())];
        var z = Math.floor(random() * 6) + 1;
        if (z == 1) {
          context.beginPath();
          context.arc(
            squareWidth / 2,
            squareWidth / 2,
            squareWidth / 2,
            0,
            Math.PI * 2,
            false,
          );
          context.fill();
        } else if (z == 2) {
          context.beginPath();
          context.fillRect(0, 0, squareWidth, squareWidth);
        } else if (z == 3) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        } else if (z == 4) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        } else if (z == 5) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI / 2);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        }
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
