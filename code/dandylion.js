import SimplexNoise from "simplex-noise";
export const rule = "Scatter fine rays between two radii around a flower head.";
export const physics = "Gusts on seed heads";
export const parameter = {
  label: "Stem count",
  min: 15,
  max: 180,
  initial: 110,
};
export const gesture =
  "Pull a black seed tuft away from the flower and release it.";
export default function draw({ touch, context, rng, time = 0, detail = 110 }) {
  var random = rng;
  function random() {
    var simplex = new SimplexNoise(random);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const width = 500,
    height = 500;
  {
    var radLow = 100;
    var radHigh = 200;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    if (touch)
      touch.pick = (x, y) => {
        const nearest = touch.targets
          .map((t) => ({ ...t, d: Math.hypot(x - t.x, y - t.y) }))
          .sort((a, b) => a.d - b.d)[0];
        if (!nearest || nearest.d > 25) return;
        const seed = (touch.data[nearest.id] = {
          x: nearest.x,
          y: nearest.y,
          angle: 0,
        });
        return {
          move(u, v) {
            seed.x = nearest.x + u - x;
            seed.y = nearest.y + v - y;
          },
          end() {
            let vy = 0;
            touch.run(nearest.id, (dt) => {
              vy += 340 * dt;
              seed.y += vy * dt;
              seed.angle += dt * 2;
              seed.x += Math.cos(seed.angle * 3) * 26 * dt;
              if (seed.y > 900) {
                seed.y = 2000;
                return false;
              }
              return true;
            });
          },
        };
      };
    function drawPuf(
      context,
      radHigh,
      radLow,
      originX,
      originY,
      repeat,
      color,
      callback,
    ) {
      context.strokeStyle = color;
      while (repeat > 0) {
        var rad = radLow + random() * (radHigh - radLow);
        var ang = random() * Math.PI * 2;
        var x = rad * Math.cos(ang);
        if (time)
          x +=
            ((rad * rad) / 1600) *
            (Math.sin(2 * time + ang * 0.4) + 0.35 * Math.sin(5 * time + ang));
        var y = rad * Math.sin(ang);
        const main = radHigh === 200;
        const seed = main && touch?.data[repeat];
        if (main && !seed)
          touch?.targets.push({ x: 250 + x, y: 250 + y, id: repeat });
        context.save();
        context.translate(originX, originY);
        context.beginPath();
        if (seed) {
          context.translate(seed.x - 250, seed.y - 250);
          context.rotate(seed.angle);
          context.translate(-x, -y);
        }
        if (seed) context.moveTo(x * 0.86, y * 0.86);
        else context.moveTo(0, 0);
        context.lineTo(x, y);
        context.closePath();
        context.stroke();
        context.restore();
        if (seed) {
          context.save();
          context.translate(seed.x, seed.y);
          context.rotate(seed.angle);
          context.translate(-250 - x, -250 - y);
        }
        callback(x, y, repeat);
        if (seed) context.restore();
        repeat--;
      }
    }
    const base = context.getTransform();
    drawPuf(
      context,
      radHigh,
      radLow,
      width / 2,
      height / 2,
      detail,
      "#ffc100",
      function (x, y, detailIndex) {
        drawPuf(
          context,
          radHigh / 10,
          radLow / 10,
          width / 2 + x,
          height / 2 + y,
          10,
          "black",
          function (x, y) {
            if (touch?.data[detailIndex]) context.save();
            if (touch?.data[detailIndex]) context.setTransform(base);

            drawPuf(
              context,
              radHigh / 10,
              radLow / 10,
              width / 2 + x,
              height / 2 + y,
              3,
              "#ffc100",
              function () {},
            );
            if (touch?.data[detailIndex]) {
              context.restore();
              context.strokeStyle = "#ffc100";
            }
          },
        );
      },
    );
  }
}
