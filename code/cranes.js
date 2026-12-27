export const rule =
  "Brace each mast with alternating diagonals. Longer cables make slower pendulums.";
export const parameter = {
  label: "Cable length",
  min: 50,
  max: 185,
  initial: 115,
};
export const physics = "Suspended loads";
export default function draw({ context: c, rng, time = 0, detail = 115 }) {
  c.fillStyle = "#7dabda";
  c.fillRect(0, 0, 500, 500);
  c.strokeStyle = "#15242e";
  c.lineWidth = 2;
  function truss(length, width) {
    c.beginPath();
    c.rect(0, 0, length, width);
    c.moveTo(0, 0);
    const count = Math.ceil(length / width);
    for (let i = 1; i <= count; i++)
      c.lineTo((length * i) / count, (i % 2) * width);
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = 70 + 165 * i,
      top = 64 + i * 72 + rng() * 45;
    c.save();
    c.translate(x, top);
    c.rotate(Math.PI / 2);
    truss(500 - top, 18);
    c.restore();
    c.save();
    c.translate(x - 54, top - 16);
    truss(179, 16);
    c.restore();
    c.beginPath();
    c.moveTo(x - 54, top - 16);
    c.lineTo(x - 10, top - 55);
    c.lineTo(x + 125, top - 16);
    c.stroke();
    c.fillStyle = "#15242e";
    c.fillRect(x - 55, top - 16, 27, 24);
    const length = detail * (0.68 + rng() * 0.5);
    // Small-angle pendulum, in canvas units per second squared.
    const angle = time
      ? 0.22 * Math.sin(time * Math.sqrt(680 / length) + i)
      : 0;
    const hook = x + 83 + length * Math.sin(angle),
      y = top + length * Math.cos(angle);
    c.beginPath();
    c.moveTo(x + 83, top);
    c.lineTo(hook, y);
    c.stroke();
    c.fillStyle = ["#f8cb48", "#f8653f", "#f1faf5"][i];
    c.fillRect(hook - 19, y, 38, 27);
    c.strokeRect(hook - 19, y, 38, 27);
  }
  c.strokeStyle = "#3c3c3b";
  c.lineWidth = 20;
  c.strokeRect(10, 10, 480, 480);
}
