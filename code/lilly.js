import SimplexNoise from "simplex-noise";

import { bodies } from "../src/bodies.js";
export const rule =
  "Place shallow ellipses closer together as they recede toward the horizon.";
export const physics = "Buoyancy on a swell";
export const parameter = {
  label: "Pad width",
  min: 45,
  max: 140,
  initial: 100,
};
export const gesture = "Glide a lily pad into another and release it to drift.";
export default function draw({ touch, context, rng, time = 0, detail = 100 }) {
  let z;

  var rr = rng;
  function random() {
    var simplex = new SimplexNoise(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const scene = touch && bodies(touch, true);
  const width = 500,
    height = 500;
  {
    function drawLilly(context, r1, r2, bh) {
      context.fillStyle = "#4AB54E";
      context.beginPath();
      context.ellipse(0, 0, r1, r2, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#30843E";
      context.beginPath();
      context.ellipse(0, 0, r1, r2, 0, Math.PI, 0, false);
      context.lineTo(r1, 0 - bh);
      context.ellipse(0, 0 - bh, r1, r2, 0, 0, Math.PI, true);
      context.closePath();
      context.fill();
      context.fillStyle = "#EFB0A1";
      context.beginPath();
      context.ellipse(0, 0, r1, r2, 0, Math.PI, 0, true);
      context.lineTo(r1, 0 - bh);
      context.ellipse(0, 0 - bh, r1, r2, 0, 0, Math.PI, false);
      context.closePath();
      context.fill();
    }
    var border = 20;
    var grd = context.createLinearGradient(0, 200, 0, 0);
    grd.addColorStop(0, "#72A2D0");
    grd.addColorStop(1, "#AFE0E1");
    context.fillStyle = grd;
    context.fillRect(0, 0, width, width / 3);
    var grd = context.createLinearGradient(0, 400, 0, 0);
    grd.addColorStop(0, "#72A2D0");
    grd.addColorStop(1, "#3083BC");
    context.fillStyle = grd;
    context.fillRect(0, width / 3, width, width);
    context.strokeStyle = "#000";
    var rows = 10;
    for (var x = 0; x < rows; x++) {
      z =
        width / 3 -
        3.5 * Math.log(Math.max(0.1, x)) * (((width / 3) * 2) / rows) +
        280;
      context.save();
      const center = width / 2 + random() * (rows - x) * 30;
      context.translate(center, z);
      if (time) {
        const phase = time * 2 - z * 0.032;
        const depth = 1 - x / rows;
        context.translate(
          11 * depth * Math.cos(phase),
          8 * depth * Math.sin(phase),
        );
      }
      var r1 = 2 + (1 - x / rows) * detail;
      var r2 = (1 - x / rows) * 16;
      var bh = 2 + (1 - x / rows) * 10;
      scene?.place(context, center, z, r1, r2 + bh / 2);
      if (time) context.rotate(0.07 * Math.cos(time * 2 - z * 0.032));
      drawLilly(context, r1, r2, bh);
      context.restore();
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
