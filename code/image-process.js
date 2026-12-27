import tinycolor from "tinycolor2";
export const rule =
  "Sample a generated sunset and turn each tile by its brightness.";
export const parameter = { label: "Tile size", min: 5, max: 40, initial: 12 };
export const physics = "Refraction in the shallows";
export const gesture = "Lift the sun and release it into the water.";
export default function draw({ touch, context, rng, time = 0, detail = 12 }) {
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
    const sunX = 120 + 260 * rng();
    const sun = touch && (touch.data.sun ??= { y: 200, age: 10 });
    if (touch)
      touch.pick = (x, y) => {
        if (y > 280 || Math.hypot(x - sunX, y - sun.y) > 116) return;
        touch.tasks.delete("sun");
        const start = sun.y;
        sun.age = 10;
        return {
          move(u, v) {
            sun.y = Math.max(16, Math.min(200, start + v - y));
          },
          end() {
            let speed = 0,
              wet = false;
            touch.run("sun", (dt) => {
              if (!wet) {
                speed += 900 * dt;
                sun.y += speed * dt;
                if (sun.y >= 165) {
                  wet = true;
                  sun.age = 0;
                  sun.force = Math.min(1, speed / 440);
                }
              } else {
                speed += (115 * (200 - sun.y) - 10 * speed) * dt;
                sun.y += speed * dt;
                sun.age += dt;
                if (sun.age > 1.8) {
                  sun.y = 200;
                  return false;
                }
              }
              return true;
            });
          },
        };
      };
    ctx.arc(sunX, sun?.y ?? 200, 115, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#b44325";
    ctx.fillRect(0, 280, 500, 220);
    if (sun?.age < 1.8) {
      const t = sun.age;
      ctx.fillStyle = "#92d6da";
      for (let i = 0; i < 36; i++) {
        const side = i % 2 ? 1 : -1;
        const px = sunX + side * (58 + t * (62 + i * 4));
        const py =
          280 - (150 + 92 * Math.sin(i * 27)) * sun.force * t + 235 * t * t;
        if (py < 280) ctx.fillRect(px, py, detail, detail);
      }
    }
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
        if (sun?.age < 1.8 && y * pxD >= 258) {
          const r = Math.hypot(x * pxD - sunX, (y * pxD - 280) * 2);
          const wave =
            Math.cos(r * 0.095 - 16 * sun.age) *
            Math.exp(-(((r - 50 - 185 * sun.age) / 64) ** 2) - sun.age) *
            sun.force;
          context.translate(0, wave * 22);
          context.rotate(wave);
        }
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
