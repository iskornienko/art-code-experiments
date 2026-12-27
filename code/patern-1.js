export const rule =
  "Reverse the direction of evenly spaced diagonal strokes at the centre line.";
export const physics = "Shear across a fold";
export const parameter = {
  label: "Line spacing",
  min: 8,
  max: 42,
  initial: 20,
};
export const gesture = "Drag the crease to fold the striped sheet.";
export default function draw({ touch, context, rng, time = 0, detail = 20 }) {
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    var border = 20;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);
    const crease = p
      ? p.strength * Math.max(-185, Math.min(185, p.x + p.dx - 230))
      : 0;
    for (var x = 0; x < width; x++) {
      if (x % detail == 0) {
        context.moveTo(0, x);
        context.lineTo(width, width + x);
        context.stroke();
      }
    }
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(x, 0);
        context.lineTo(
          width / 2 +
            crease +
            (time ? 22 * Math.sin((width / 2 - x) * 0.025 - time * 3) : 0),
          width / 2 - x,
        );
        context.stroke();
      }
    }
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(
          width / 2 + crease + (time ? 22 * Math.sin(x * 0.025 - time * 3) : 0),
          x - 10,
        );
        context.lineTo(width, x - width / 2);
        context.stroke();
      }
    }
    context.fillStyle = "grey";
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(width / 2 + crease + x, width / 2);
        context.lineTo(width / 2 + width + x, width / 2 - width);
        context.lineTo(width / 2 + width + x, width / 2 + width);
        context.lineTo(width / 2 + crease + x, width / 2);
        context.stroke();
      }
    }
    context.strokeStyle = "#000";
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
