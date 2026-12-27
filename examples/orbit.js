export const rule = "Place twelve circles around a ring with seeded radii.";
export default function draw({ context, rng }) {
  context.translate(250, 250);
  for (let i = 0; i < 12; i++) {
    context.rotate(Math.PI / 6);
    context.fillStyle = i % 2 ? "#bd441a" : "#063641";
    context.beginPath();
    context.arc(155, 0, 12 + 32 * rng(), 0, 2 * Math.PI);
    context.fill();
  }
}
