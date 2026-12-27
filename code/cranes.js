import SimplexNoise from "simplex-noise";
export const rule = "Intersect diagonal braces between paired steel uprights.";
export default function draw({ context, rng }) {
  let clr;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500,
    height = 500;
  {
    function line_intersect(x1, y1, x2, y2, x3, y3, x4, y4) {
      var ua,
        ub,
        denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
      if (denom == 0) {
        return null;
      }
      ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
      ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
      return {
        x: x1 + ua * (x2 - x1),
        y: y1 + ua * (y2 - y1),
        seg1: ua >= 0 && ua <= 1,
        seg2: ub >= 0 && ub <= 1,
      };
    }
    function drawCrossStitch(lp, rightPole, leftPole, clr) {
      var np;
      var x = 0;
      context.beginPath();
      context.moveTo(width, 0);
      context.lineTo(lp.x, lp.y);
      while (true) {
        var inL = x % 2 == 0 ? rightPole : leftPole;
        var inT =
          x % 2 == 0
            ? [
                [lp.x, lp.y],
                [lp.x + bW, lp.y - bW],
              ]
            : [
                [lp.x, lp.y],
                [lp.x - bW, lp.y - bW],
              ];
        np = line_intersect(
          inL[0][0],
          inL[0][1],
          inL[1][0],
          inL[1][1],
          inT[0][0],
          inT[0][1],
          inT[1][0],
          inT[1][1],
        );
        if (Math.abs(np.y) > ht) break;
        context.lineTo(lp.x, lp.y);
        context.lineTo(np.x, np.y);
        lp = np;
        x = x + 1;
      }
      context.lineTo(width, width);
      var clr = [
        "#7dabda",
        "#e4c2d0",
        "#2c7c4c",
        "#648cac",
        "#b4ccce",
        "#315741",
      ];
      context.fillStyle = clr[Math.floor(clr.length * random())];
      context.fill();
    }
    var rr = [];
    var dd = [];
    var b = 10;
    var x = b;
    while (x < width) {
      var r = 10 + random() * 30;
      rr.push(r);
      dd.push(rr.reduce((partialSum, a) => partialSum + a, 0) * 2 + b - r);
      x += r;
    }
    for (var x = 0; x < dd.length - 1; x++) {
      context.save();
      context.translate(dd[x] - rr[x] / 2 - 20, 0);
      var ht = width;
      var bW = 100;
      rng();
      clr = x % 2 == 0 ? "#fff" : "#000";
      drawCrossStitch(
        { x: 0, y: 0 },
        [
          [0, 0],
          [0, 70],
        ],
        [
          [rr[x], 0],
          [rr[x], 70],
        ],
        clr,
      );
      context.restore();
    }

    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}
