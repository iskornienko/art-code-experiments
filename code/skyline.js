import SimplexNoise from "simplex-noise";
export const rule = "Vary the height and roofline of neighbouring buildings.";
export const parameter = {
  label: "Building width",
  min: 15,
  max: 60,
  initial: 30,
};
export const physics = "Solar arc";
export const gesture = "Tap the sky to launch a firework above the roofs.";
export default function draw({ touch, context, rng, time = 0, detail = 30 }) {
  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500,
    height = 500;
  {
    function getRand(old, f) {
      var r = f();
      while (Math.abs(old - r) < 10) {
        r = f();
      }
      return r;
    }
    context.fillStyle = "black";
    context.fillRect(0, 0, width, width);
    var grd = context.createLinearGradient(0, 500, 0, 0);
    if (time) {
      const altitude = Math.sin(time * 0.47);
      grd.addColorStop(0, altitude > 0 ? "#eb381a" : "#342658");
      grd.addColorStop(
        0.62,
        "hsl(" + (210 + altitude * 32) + " 70% " + (68 + altitude * 24) + "%)",
      );
    } else grd.addColorStop(0, "red");
    grd.addColorStop(1, "white");
    context.fillStyle = grd;
    context.strokeStyle = "black";
    var cx = 0;
    var base = (width * 2) / 3;
    var bWidth = detail;
    var offset = 0;
    context.beginPath();
    context.moveTo(cx, offset);
    while (cx < width) {
      var t = random() > 0.1 && offset < 0 ? 5 : 0;
      if (t == 0) {
        if (offset < -20) {
          var a = Math.floor(Math.abs(random()) * 6) + 4;
          var b = a + Math.floor(Math.abs(random()) * 4) + 2;
          var c = b + Math.floor(Math.abs(random()) * 10) + 15;
          if (Math.abs(random()) < 0.5) {
            context.lineTo(cx - bWidth / 2 - 2, base + offset);
            context.lineTo(cx - bWidth / 2, base + offset - c);
            context.lineTo(cx - bWidth / 2 + 2, base + offset);
            context.lineTo(cx, base + offset);
          } else {
            context.lineTo(cx - bWidth / 2 - a, base + offset);
            context.lineTo(cx - bWidth / 2 - a, base + offset - b);
            context.lineTo(cx - bWidth / 2 - 2, base + offset - b);
            context.lineTo(cx - bWidth / 2, base + offset - c);
            context.lineTo(cx - bWidth / 2 + 2, base + offset - b);
            context.lineTo(cx - bWidth / 2 + a, base + offset - b);
            context.lineTo(cx - bWidth / 2 + a, base + offset);
            context.lineTo(cx, base + offset);
          }
        } else if (offset < 0) {
          context.lineTo(cx - bWidth / 2 - 4, base + offset);
          context.lineTo(cx - bWidth / 2 - 4, base + offset - 4);
          context.lineTo(cx - bWidth / 2 + 4, base + offset - 4);
          context.lineTo(cx - bWidth / 2 + 4, base + offset);
          context.lineTo(cx, base + offset);
        } else {
          context.lineTo(cx, base + offset);
        }
      } else {
        context.lineTo(cx, base + offset + t);
      }
      offset = getRand(offset, function () {
        return random() * 50;
      });
      context.lineTo(cx, base + offset);
      cx += bWidth;
    }
    context.lineTo(width, 0);
    context.fill();
    context.save();
    context.clip();
    if (time) {
      context.save();
      context.clip();
      context.fillStyle = "#ffce48";
      context.beginPath();
      context.arc(
        250 - 170 * Math.cos(time * 0.47),
        280 - 180 * Math.sin(time * 0.47),
        33,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.restore();
    }
    if (p) {
      context.save();
      const t = p.held ? p.age % 1.7 : p.age,
        x = p.x + p.dx,
        y = Math.min(235, p.y + p.dy);
      context.lineWidth = 2;
      if (t < 0.32) {
        context.fillStyle = "#fff";
        context.fillRect(x, 340 + ((y - 340) * t) / 0.32, 3, 19);
      } else {
        const s = t - 0.32;
        context.globalAlpha = Math.max(0, 1 - s * 0.8);
        for (let j = 0; j < 60; j++) {
          const speed = 65 + ((j * 53) % 127),
            angle = j * 2.4;
          context.strokeStyle = ["#fff", "#dc3523", "#ffdb52", "#6938a4"][
            j % 4
          ];
          context.beginPath();
          for (const a of [s * 0.86, s])
            context.lineTo(
              x + speed * Math.cos(angle) * a,
              y + speed * Math.sin(angle) * a + 110 * a * a,
            );
          context.stroke();
        }
      }
      context.restore();
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
