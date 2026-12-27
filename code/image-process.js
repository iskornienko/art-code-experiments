import tinycolor from "tinycolor2";
export const rule =
  "Sample a generated sunset and turn each tile by its brightness.";
export const parameter = { label: "Tile size", min: 5, max: 40, initial: 12 };
export const physics = "Refraction in the shallows";
export default function draw({ context, rng, time = 0, detail = 12 }) {
  const width = 500,
    height = 500;
  {
    const ctx = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    ctx.canvas.width = ctx.canvas.height = 500;
    ctx.fillStyle = "#518aa1";
    ctx.fillRect(0, 0, 500, 500);
    ctx.fillStyle = "#f5bd45";
    ctx.beginPath();
    ctx.arc(120 + 260 * rng(), 200, 115, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#b44325";
    ctx.fillRect(0, 280, 500, 220);
    var pxD = detail;
    var ar = [];
    for (var y = 0; y < height / pxD; y++) {
      var br = [];
      for (var x = 0; x < width / pxD; x++) {
        var pix = ctx.getImageData(
          x * pxD + pxD / 2,
          y * pxD + pxD / 2,
          1,
          1,
        ).data;
        br.push("rgb(" + pix[0] + "," + pix[1] + "," + pix[2] + ")");
      }
      ar.push(br);
    }
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    for (var y = 0; y < ar.length; y++) {
      for (var x = 0; x < ar[y].length; x++) {
        var c = tinycolor(ar[y][x]);
        context.fillStyle = c.saturate(30).toString();
        context.save();
        context.translate(x * pxD + pxD / 2, y * pxD + pxD / 2);
        if (time && y * pxD >= 270) {
          const phase = x * 0.43 + y * 0.8 - 3 * time;
          context.translate(
            pxD * 0.26 * Math.sin(phase),
            pxD * 0.18 * Math.cos(phase),
          );
          context.rotate(0.5 * Math.cos(phase));
        }
        context.rotate(Math.PI * (c.getBrightness() / 255));
        context.fillRect(0 - pxD / 2 + 1, 0 - pxD / 2 + 1, pxD - 2, pxD - 2);
        context.restore();
      }
    }
  }
}
