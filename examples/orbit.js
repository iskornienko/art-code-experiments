export const physics="Orbital motion";
export const parameter={label:"Orbit radius",min:60,max:198,initial:155};
export const rule = "Place twelve circles around a ring with seeded radii.";
export default function draw({ context, rng, time=0, detail=155 }) {
  context.translate(250, 250);
  context.rotate(time*(155/detail)**1.5);
  for (let i = 0; i < 12; i++) {
    context.rotate(Math.PI / 6);
    context.fillStyle = i % 2 ? "#bd441a" : "#063641";
    context.beginPath();
    context.arc(detail, 0, 12 + 32 * rng(), 0, 2 * Math.PI);
    context.fill();
  }
}
