export const rule = "Outline adjoining triangles in sampled colours.";
export const physics = "Coupled oscillators";
export const parameter = { label: "Amplitude", min: 20, max: 100, initial: 60 };
export default function draw({ context, rng, time = 0, detail = 60 }) {
  let mid;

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

    var clr = ["#801100", "#b62203", "#d73502", "#fc6400", "#ff7500"];

    context.fillStyle = "white";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.save();
    context.translate(15, width / 2);
    var r = detail;
    context.fillStyle = "#b7e8eb";
    context.fillRect(0, 1 - r / 4, width, r / 2);
    context.fillStyle = "rgba(252,192,38,.25)";
    context.fillRect(0, 1 - r, width, r * 2);
    var last = [0, 0];
    var current;
    for (var x = 0; x < width / 10; x++) {
      current = [x * 20, r * 5 * Math.cos(x * 100 + time * (1.2 + x * 0.013))];
      mid = [(last[0] - current[0]) / 2, (last[1] - current[1]) / 2];
      context.strokeStyle = clr[Math.floor(clr.length * rng())];
      context.beginPath();
      context.moveTo(last[0], last[1]);
      context.lineTo(mid[0], mid[1]);
      context.stroke();
      last = current;
    }

    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
