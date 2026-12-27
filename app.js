var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/alea/alea.js
var require_alea = __commonJS({
  "node_modules/alea/alea.js"(exports, module) {
    (function(root, factory) {
      if (typeof exports === "object") {
        module.exports = factory();
      } else if (typeof define === "function" && define.amd) {
        define(factory);
      } else {
        root.Alea = factory();
      }
    })(exports, function() {
      "use strict";
      Alea2.importState = function(i) {
        var random = new Alea2();
        random.importState(i);
        return random;
      };
      return Alea2;
      function Alea2() {
        return (function(args) {
          var s0 = 0;
          var s1 = 0;
          var s2 = 0;
          var c = 1;
          if (args.length == 0) {
            args = [+/* @__PURE__ */ new Date()];
          }
          var mash = Mash();
          s0 = mash(" ");
          s1 = mash(" ");
          s2 = mash(" ");
          for (var i = 0; i < args.length; i++) {
            s0 -= mash(args[i]);
            if (s0 < 0) {
              s0 += 1;
            }
            s1 -= mash(args[i]);
            if (s1 < 0) {
              s1 += 1;
            }
            s2 -= mash(args[i]);
            if (s2 < 0) {
              s2 += 1;
            }
          }
          mash = null;
          var random = function() {
            var t = 2091639 * s0 + c * 23283064365386963e-26;
            s0 = s1;
            s1 = s2;
            return s2 = t - (c = t | 0);
          };
          random.next = random;
          random.uint32 = function() {
            return random() * 4294967296;
          };
          random.fract53 = function() {
            return random() + (random() * 2097152 | 0) * 11102230246251565e-32;
          };
          random.version = "Alea 0.9";
          random.args = args;
          random.exportState = function() {
            return [s0, s1, s2, c];
          };
          random.importState = function(i2) {
            s0 = +i2[0] || 0;
            s1 = +i2[1] || 0;
            s2 = +i2[2] || 0;
            c = +i2[3] || 0;
          };
          return random;
        })(Array.prototype.slice.call(arguments));
      }
      function Mash() {
        var n = 4022871197;
        var mash = function(data) {
          data = data.toString();
          for (var i = 0; i < data.length; i++) {
            n += data.charCodeAt(i);
            var h = 0.02519603282416938 * n;
            n = h >>> 0;
            h -= n;
            h *= n;
            n = h >>> 0;
            h -= n;
            n += h * 4294967296;
          }
          return (n >>> 0) * 23283064365386963e-26;
        };
        mash.version = "Mash 0.9";
        return mash;
      }
    });
  }
});

// src/touch.js
var Touch = class {
  data = {};
  tasks = /* @__PURE__ */ new Map();
  frame(context) {
    this.inverse = context.getTransform().inverse();
    this.targets = [];
    this.pick = null;
  }
  point(context, x = 0, y = 0) {
    return this.inverse.transformPoint(
      context.getTransform().transformPoint({ x, y })
    );
  }
  run(key, step) {
    this.tasks.set(key, step);
  }
  advance(dt) {
    const n = Math.ceil(dt * 120);
    for (let i = 0; i < n; i++)
      for (const [key, step] of this.tasks)
        if (!step(dt / n)) this.tasks.delete(key);
  }
  // Damped release shared by the elastic studies. Each sketch maps the
  // pressure and displacement into its own geometry.
  press(x, y) {
    if (this.pick) return this.pick(x, y);
    const p = this.pull = {
      x,
      y,
      dx: 0,
      dy: 0,
      strength: 1,
      age: 0,
      held: true
    };
    this.run("pull", (dt) => {
      p.age += dt;
      if (p.held) return true;
      p.release += dt;
      p.strength = Math.exp(-4 * p.release) * Math.cos(10 * p.release);
      if (p.release < 1.8) return true;
      this.pull = null;
    });
    return {
      move: (a, b) => {
        p.dx = a - x;
        p.dy = b - y;
      },
      end: () => {
        p.release = 0;
        p.held = false;
      }
    };
  }
};
function bind(canvas, getTouch, wake2) {
  let active;
  function coords(e) {
    const box = canvas.getBoundingClientRect();
    const p = getTouch().inverse.transformPoint({
      x: (e.clientX - box.left) * canvas.width / box.width,
      y: (e.clientY - box.top) * canvas.height / box.height
    });
    return [p.x, p.y];
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || active) return;
    const [x, y] = coords(e);
    if (x < 0 || x > 500 || y < 0 || y > 500) return;
    const touch = getTouch(), drag = touch.press(x, y);
    if (!drag) return;
    active = { touch, drag, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    wake2();
  };
  canvas.onpointermove = (e) => {
    if (active?.id !== e.pointerId || active.touch !== getTouch()) return;
    active.drag.move?.(...coords(e));
    wake2();
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = (e) => {
    if (active?.id !== e.pointerId) return;
    if (active.touch === getTouch()) {
      active.drag.end?.();
      wake2();
    }
    active = null;
  };
}

// src/app.js
var import_alea = __toESM(require_alea(), 1);

// code/buildings.js
var buildings_exports = {};
__export(buildings_exports, {
  default: () => draw,
  gesture: () => gesture,
  parameter: () => parameter,
  physics: () => physics,
  rule: () => rule
});

// node_modules/simplex-noise/dist/esm/simplex-noise.js
var F2 = 0.5 * (Math.sqrt(3) - 1);
var G2 = (3 - Math.sqrt(3)) / 6;
var F3 = 1 / 3;
var G3 = 1 / 6;
var F4 = (Math.sqrt(5) - 1) / 4;
var G4 = (5 - Math.sqrt(5)) / 20;
var grad3 = new Float32Array([
  1,
  1,
  0,
  -1,
  1,
  0,
  1,
  -1,
  0,
  -1,
  -1,
  0,
  1,
  0,
  1,
  -1,
  0,
  1,
  1,
  0,
  -1,
  -1,
  0,
  -1,
  0,
  1,
  1,
  0,
  -1,
  1,
  0,
  1,
  -1,
  0,
  -1,
  -1
]);
var grad4 = new Float32Array([
  0,
  1,
  1,
  1,
  0,
  1,
  1,
  -1,
  0,
  1,
  -1,
  1,
  0,
  1,
  -1,
  -1,
  0,
  -1,
  1,
  1,
  0,
  -1,
  1,
  -1,
  0,
  -1,
  -1,
  1,
  0,
  -1,
  -1,
  -1,
  1,
  0,
  1,
  1,
  1,
  0,
  1,
  -1,
  1,
  0,
  -1,
  1,
  1,
  0,
  -1,
  -1,
  -1,
  0,
  1,
  1,
  -1,
  0,
  1,
  -1,
  -1,
  0,
  -1,
  1,
  -1,
  0,
  -1,
  -1,
  1,
  1,
  0,
  1,
  1,
  1,
  0,
  -1,
  1,
  -1,
  0,
  1,
  1,
  -1,
  0,
  -1,
  -1,
  1,
  0,
  1,
  -1,
  1,
  0,
  -1,
  -1,
  -1,
  0,
  1,
  -1,
  -1,
  0,
  -1,
  1,
  1,
  1,
  0,
  1,
  1,
  -1,
  0,
  1,
  -1,
  1,
  0,
  1,
  -1,
  -1,
  0,
  -1,
  1,
  1,
  0,
  -1,
  1,
  -1,
  0,
  -1,
  -1,
  1,
  0,
  -1,
  -1,
  -1,
  0
]);
var SimplexNoise = class {
  /**
   * Creates a new `SimplexNoise` instance.
   * This involves some setup. You can save a few cpu cycles by reusing the same instance.
   * @param randomOrSeed A random number generator or a seed (string|number).
   * Defaults to Math.random (random irreproducible initialization).
   */
  constructor(randomOrSeed = Math.random) {
    const random = typeof randomOrSeed == "function" ? randomOrSeed : alea(randomOrSeed);
    this.p = buildPermutationTable(random);
    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);
    for (let i = 0; i < 512; i++) {
      this.perm[i] = this.p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }
  /**
   * Samples the noise field in 2 dimensions
   * @param x
   * @param y
   * @returns a number in the interval [-1, 1]
   */
  noise2D(x, y) {
    const permMod12 = this.permMod12;
    const perm = this.perm;
    let n0 = 0;
    let n1 = 0;
    let n2 = 0;
    const s = (x + y) * F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = x - X0;
    const y0 = y - Y0;
    let i1, j1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;
    const ii = i & 255;
    const jj = j & 255;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      const gi0 = permMod12[ii + perm[jj]] * 3;
      t0 *= t0;
      n0 = t0 * t0 * (grad3[gi0] * x0 + grad3[gi0 + 1] * y0);
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      const gi1 = permMod12[ii + i1 + perm[jj + j1]] * 3;
      t1 *= t1;
      n1 = t1 * t1 * (grad3[gi1] * x1 + grad3[gi1 + 1] * y1);
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) {
      const gi2 = permMod12[ii + 1 + perm[jj + 1]] * 3;
      t2 *= t2;
      n2 = t2 * t2 * (grad3[gi2] * x2 + grad3[gi2 + 1] * y2);
    }
    return 70 * (n0 + n1 + n2);
  }
  /**
   * Samples the noise field in 3 dimensions
   * @param x
   * @param y
   * @param z
   * @returns a number in the interval [-1, 1]
   */
  noise3D(x, y, z) {
    const permMod12 = this.permMod12;
    const perm = this.perm;
    let n0, n1, n2, n3;
    const s = (x + y + z) * F3;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const k = Math.floor(z + s);
    const t = (i + j + k) * G3;
    const X0 = i - t;
    const Y0 = j - t;
    const Z0 = k - t;
    const x0 = x - X0;
    const y0 = y - Y0;
    const z0 = z - Z0;
    let i1, j1, k1;
    let i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i2 = 1;
        j2 = 1;
        k2 = 0;
      } else if (x0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i2 = 1;
        j2 = 0;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i2 = 1;
        j2 = 0;
        k2 = 1;
      }
    } else {
      if (y0 < z0) {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i2 = 0;
        j2 = 1;
        k2 = 1;
      } else if (x0 < z0) {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i2 = 0;
        j2 = 1;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i2 = 1;
        j2 = 1;
        k2 = 0;
      }
    }
    const x1 = x0 - i1 + G3;
    const y1 = y0 - j1 + G3;
    const z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3;
    const y2 = y0 - j2 + 2 * G3;
    const z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3;
    const y3 = y0 - 1 + 3 * G3;
    const z3 = z0 - 1 + 3 * G3;
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t0 < 0)
      n0 = 0;
    else {
      const gi0 = permMod12[ii + perm[jj + perm[kk]]] * 3;
      t0 *= t0;
      n0 = t0 * t0 * (grad3[gi0] * x0 + grad3[gi0 + 1] * y0 + grad3[gi0 + 2] * z0);
    }
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t1 < 0)
      n1 = 0;
    else {
      const gi1 = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3;
      t1 *= t1;
      n1 = t1 * t1 * (grad3[gi1] * x1 + grad3[gi1 + 1] * y1 + grad3[gi1 + 2] * z1);
    }
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t2 < 0)
      n2 = 0;
    else {
      const gi2 = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3;
      t2 *= t2;
      n2 = t2 * t2 * (grad3[gi2] * x2 + grad3[gi2 + 1] * y2 + grad3[gi2 + 2] * z2);
    }
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t3 < 0)
      n3 = 0;
    else {
      const gi3 = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3;
      t3 *= t3;
      n3 = t3 * t3 * (grad3[gi3] * x3 + grad3[gi3 + 1] * y3 + grad3[gi3 + 2] * z3);
    }
    return 32 * (n0 + n1 + n2 + n3);
  }
  /**
   * Samples the noise field in 4 dimensions
   * @param x
   * @param y
   * @param z
   * @returns a number in the interval [-1, 1]
   */
  noise4D(x, y, z, w) {
    const perm = this.perm;
    let n0, n1, n2, n3, n4;
    const s = (x + y + z + w) * F4;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const k = Math.floor(z + s);
    const l = Math.floor(w + s);
    const t = (i + j + k + l) * G4;
    const X0 = i - t;
    const Y0 = j - t;
    const Z0 = k - t;
    const W0 = l - t;
    const x0 = x - X0;
    const y0 = y - Y0;
    const z0 = z - Z0;
    const w0 = w - W0;
    let rankx = 0;
    let ranky = 0;
    let rankz = 0;
    let rankw = 0;
    if (x0 > y0)
      rankx++;
    else
      ranky++;
    if (x0 > z0)
      rankx++;
    else
      rankz++;
    if (x0 > w0)
      rankx++;
    else
      rankw++;
    if (y0 > z0)
      ranky++;
    else
      rankz++;
    if (y0 > w0)
      ranky++;
    else
      rankw++;
    if (z0 > w0)
      rankz++;
    else
      rankw++;
    const i1 = rankx >= 3 ? 1 : 0;
    const j1 = ranky >= 3 ? 1 : 0;
    const k1 = rankz >= 3 ? 1 : 0;
    const l1 = rankw >= 3 ? 1 : 0;
    const i2 = rankx >= 2 ? 1 : 0;
    const j2 = ranky >= 2 ? 1 : 0;
    const k2 = rankz >= 2 ? 1 : 0;
    const l2 = rankw >= 2 ? 1 : 0;
    const i3 = rankx >= 1 ? 1 : 0;
    const j3 = ranky >= 1 ? 1 : 0;
    const k3 = rankz >= 1 ? 1 : 0;
    const l3 = rankw >= 1 ? 1 : 0;
    const x1 = x0 - i1 + G4;
    const y1 = y0 - j1 + G4;
    const z1 = z0 - k1 + G4;
    const w1 = w0 - l1 + G4;
    const x2 = x0 - i2 + 2 * G4;
    const y2 = y0 - j2 + 2 * G4;
    const z2 = z0 - k2 + 2 * G4;
    const w2 = w0 - l2 + 2 * G4;
    const x3 = x0 - i3 + 3 * G4;
    const y3 = y0 - j3 + 3 * G4;
    const z3 = z0 - k3 + 3 * G4;
    const w3 = w0 - l3 + 3 * G4;
    const x4 = x0 - 1 + 4 * G4;
    const y4 = y0 - 1 + 4 * G4;
    const z4 = z0 - 1 + 4 * G4;
    const w4 = w0 - 1 + 4 * G4;
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    const ll = l & 255;
    let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0 - w0 * w0;
    if (t0 < 0)
      n0 = 0;
    else {
      const gi0 = perm[ii + perm[jj + perm[kk + perm[ll]]]] % 32 * 4;
      t0 *= t0;
      n0 = t0 * t0 * (grad4[gi0] * x0 + grad4[gi0 + 1] * y0 + grad4[gi0 + 2] * z0 + grad4[gi0 + 3] * w0);
    }
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1 - w1 * w1;
    if (t1 < 0)
      n1 = 0;
    else {
      const gi1 = perm[ii + i1 + perm[jj + j1 + perm[kk + k1 + perm[ll + l1]]]] % 32 * 4;
      t1 *= t1;
      n1 = t1 * t1 * (grad4[gi1] * x1 + grad4[gi1 + 1] * y1 + grad4[gi1 + 2] * z1 + grad4[gi1 + 3] * w1);
    }
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2 - w2 * w2;
    if (t2 < 0)
      n2 = 0;
    else {
      const gi2 = perm[ii + i2 + perm[jj + j2 + perm[kk + k2 + perm[ll + l2]]]] % 32 * 4;
      t2 *= t2;
      n2 = t2 * t2 * (grad4[gi2] * x2 + grad4[gi2 + 1] * y2 + grad4[gi2 + 2] * z2 + grad4[gi2 + 3] * w2);
    }
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3 - w3 * w3;
    if (t3 < 0)
      n3 = 0;
    else {
      const gi3 = perm[ii + i3 + perm[jj + j3 + perm[kk + k3 + perm[ll + l3]]]] % 32 * 4;
      t3 *= t3;
      n3 = t3 * t3 * (grad4[gi3] * x3 + grad4[gi3 + 1] * y3 + grad4[gi3 + 2] * z3 + grad4[gi3 + 3] * w3);
    }
    let t4 = 0.6 - x4 * x4 - y4 * y4 - z4 * z4 - w4 * w4;
    if (t4 < 0)
      n4 = 0;
    else {
      const gi4 = perm[ii + 1 + perm[jj + 1 + perm[kk + 1 + perm[ll + 1]]]] % 32 * 4;
      t4 *= t4;
      n4 = t4 * t4 * (grad4[gi4] * x4 + grad4[gi4 + 1] * y4 + grad4[gi4 + 2] * z4 + grad4[gi4 + 3] * w4);
    }
    return 27 * (n0 + n1 + n2 + n3 + n4);
  }
};
var simplex_noise_default = SimplexNoise;
function buildPermutationTable(random) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    p[i] = i;
  }
  for (let i = 0; i < 255; i++) {
    const r = i + ~~(random() * (256 - i));
    const aux = p[i];
    p[i] = p[r];
    p[r] = aux;
  }
  return p;
}
function alea(seed) {
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  let c = 1;
  const mash = masher();
  s0 = mash(" ");
  s1 = mash(" ");
  s2 = mash(" ");
  s0 -= mash(seed);
  if (s0 < 0) {
    s0 += 1;
  }
  s1 -= mash(seed);
  if (s1 < 0) {
    s1 += 1;
  }
  s2 -= mash(seed);
  if (s2 < 0) {
    s2 += 1;
  }
  return function() {
    const t = 2091639 * s0 + c * 23283064365386963e-26;
    s0 = s1;
    s1 = s2;
    return s2 = t - (c = t | 0);
  };
}
function masher() {
  let n = 4022871197;
  return function(data) {
    data = data.toString();
    for (let i = 0; i < data.length; i++) {
      n += data.charCodeAt(i);
      let h = 0.02519603282416938 * n;
      n = h >>> 0;
      h -= n;
      h *= n;
      n = h >>> 0;
      h -= n;
      n += h * 4294967296;
    }
    return (n >>> 0) * 23283064365386963e-26;
  };
}

// node_modules/tinycolor2/esm/tinycolor.js
function _typeof(obj) {
  "@babel/helpers - typeof";
  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(obj2) {
    return typeof obj2;
  } : function(obj2) {
    return obj2 && "function" == typeof Symbol && obj2.constructor === Symbol && obj2 !== Symbol.prototype ? "symbol" : typeof obj2;
  }, _typeof(obj);
}
var trimLeft = /^\s+/;
var trimRight = /\s+$/;
function tinycolor(color, opts) {
  color = color ? color : "";
  opts = opts || {};
  if (color instanceof tinycolor) {
    return color;
  }
  if (!(this instanceof tinycolor)) {
    return new tinycolor(color, opts);
  }
  var rgb = inputToRGB(color);
  this._originalInput = color, this._r = rgb.r, this._g = rgb.g, this._b = rgb.b, this._a = rgb.a, this._roundA = Math.round(100 * this._a) / 100, this._format = opts.format || rgb.format;
  this._gradientType = opts.gradientType;
  if (this._r < 1) this._r = Math.round(this._r);
  if (this._g < 1) this._g = Math.round(this._g);
  if (this._b < 1) this._b = Math.round(this._b);
  this._ok = rgb.ok;
}
tinycolor.prototype = {
  isDark: function isDark() {
    return this.getBrightness() < 128;
  },
  isLight: function isLight() {
    return !this.isDark();
  },
  isValid: function isValid() {
    return this._ok;
  },
  getOriginalInput: function getOriginalInput() {
    return this._originalInput;
  },
  getFormat: function getFormat() {
    return this._format;
  },
  getAlpha: function getAlpha() {
    return this._a;
  },
  getBrightness: function getBrightness() {
    var rgb = this.toRgb();
    return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1e3;
  },
  getLuminance: function getLuminance() {
    var rgb = this.toRgb();
    var RsRGB, GsRGB, BsRGB, R, G, B;
    RsRGB = rgb.r / 255;
    GsRGB = rgb.g / 255;
    BsRGB = rgb.b / 255;
    if (RsRGB <= 0.03928) R = RsRGB / 12.92;
    else R = Math.pow((RsRGB + 0.055) / 1.055, 2.4);
    if (GsRGB <= 0.03928) G = GsRGB / 12.92;
    else G = Math.pow((GsRGB + 0.055) / 1.055, 2.4);
    if (BsRGB <= 0.03928) B = BsRGB / 12.92;
    else B = Math.pow((BsRGB + 0.055) / 1.055, 2.4);
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  },
  setAlpha: function setAlpha(value) {
    this._a = boundAlpha(value);
    this._roundA = Math.round(100 * this._a) / 100;
    return this;
  },
  toHsv: function toHsv() {
    var hsv = rgbToHsv(this._r, this._g, this._b);
    return {
      h: hsv.h * 360,
      s: hsv.s,
      v: hsv.v,
      a: this._a
    };
  },
  toHsvString: function toHsvString() {
    var hsv = rgbToHsv(this._r, this._g, this._b);
    var h = Math.round(hsv.h * 360), s = Math.round(hsv.s * 100), v = Math.round(hsv.v * 100);
    return this._a == 1 ? "hsv(" + h + ", " + s + "%, " + v + "%)" : "hsva(" + h + ", " + s + "%, " + v + "%, " + this._roundA + ")";
  },
  toHsl: function toHsl() {
    var hsl = rgbToHsl(this._r, this._g, this._b);
    return {
      h: hsl.h * 360,
      s: hsl.s,
      l: hsl.l,
      a: this._a
    };
  },
  toHslString: function toHslString() {
    var hsl = rgbToHsl(this._r, this._g, this._b);
    var h = Math.round(hsl.h * 360), s = Math.round(hsl.s * 100), l = Math.round(hsl.l * 100);
    return this._a == 1 ? "hsl(" + h + ", " + s + "%, " + l + "%)" : "hsla(" + h + ", " + s + "%, " + l + "%, " + this._roundA + ")";
  },
  toHex: function toHex(allow3Char) {
    return rgbToHex(this._r, this._g, this._b, allow3Char);
  },
  toHexString: function toHexString(allow3Char) {
    return "#" + this.toHex(allow3Char);
  },
  toHex8: function toHex8(allow4Char) {
    return rgbaToHex(this._r, this._g, this._b, this._a, allow4Char);
  },
  toHex8String: function toHex8String(allow4Char) {
    return "#" + this.toHex8(allow4Char);
  },
  toRgb: function toRgb() {
    return {
      r: Math.round(this._r),
      g: Math.round(this._g),
      b: Math.round(this._b),
      a: this._a
    };
  },
  toRgbString: function toRgbString() {
    return this._a == 1 ? "rgb(" + Math.round(this._r) + ", " + Math.round(this._g) + ", " + Math.round(this._b) + ")" : "rgba(" + Math.round(this._r) + ", " + Math.round(this._g) + ", " + Math.round(this._b) + ", " + this._roundA + ")";
  },
  toPercentageRgb: function toPercentageRgb() {
    return {
      r: Math.round(bound01(this._r, 255) * 100) + "%",
      g: Math.round(bound01(this._g, 255) * 100) + "%",
      b: Math.round(bound01(this._b, 255) * 100) + "%",
      a: this._a
    };
  },
  toPercentageRgbString: function toPercentageRgbString() {
    return this._a == 1 ? "rgb(" + Math.round(bound01(this._r, 255) * 100) + "%, " + Math.round(bound01(this._g, 255) * 100) + "%, " + Math.round(bound01(this._b, 255) * 100) + "%)" : "rgba(" + Math.round(bound01(this._r, 255) * 100) + "%, " + Math.round(bound01(this._g, 255) * 100) + "%, " + Math.round(bound01(this._b, 255) * 100) + "%, " + this._roundA + ")";
  },
  toName: function toName() {
    if (this._a === 0) {
      return "transparent";
    }
    if (this._a < 1) {
      return false;
    }
    return hexNames[rgbToHex(this._r, this._g, this._b, true)] || false;
  },
  toFilter: function toFilter(secondColor) {
    var hex8String = "#" + rgbaToArgbHex(this._r, this._g, this._b, this._a);
    var secondHex8String = hex8String;
    var gradientType = this._gradientType ? "GradientType = 1, " : "";
    if (secondColor) {
      var s = tinycolor(secondColor);
      secondHex8String = "#" + rgbaToArgbHex(s._r, s._g, s._b, s._a);
    }
    return "progid:DXImageTransform.Microsoft.gradient(" + gradientType + "startColorstr=" + hex8String + ",endColorstr=" + secondHex8String + ")";
  },
  toString: function toString(format) {
    var formatSet = !!format;
    format = format || this._format;
    var formattedString = false;
    var hasAlpha = this._a < 1 && this._a >= 0;
    var needsAlphaFormat = !formatSet && hasAlpha && (format === "hex" || format === "hex6" || format === "hex3" || format === "hex4" || format === "hex8" || format === "name");
    if (needsAlphaFormat) {
      if (format === "name" && this._a === 0) {
        return this.toName();
      }
      return this.toRgbString();
    }
    if (format === "rgb") {
      formattedString = this.toRgbString();
    }
    if (format === "prgb") {
      formattedString = this.toPercentageRgbString();
    }
    if (format === "hex" || format === "hex6") {
      formattedString = this.toHexString();
    }
    if (format === "hex3") {
      formattedString = this.toHexString(true);
    }
    if (format === "hex4") {
      formattedString = this.toHex8String(true);
    }
    if (format === "hex8") {
      formattedString = this.toHex8String();
    }
    if (format === "name") {
      formattedString = this.toName();
    }
    if (format === "hsl") {
      formattedString = this.toHslString();
    }
    if (format === "hsv") {
      formattedString = this.toHsvString();
    }
    return formattedString || this.toHexString();
  },
  clone: function clone() {
    return tinycolor(this.toString());
  },
  _applyModification: function _applyModification(fn, args) {
    var color = fn.apply(null, [this].concat([].slice.call(args)));
    this._r = color._r;
    this._g = color._g;
    this._b = color._b;
    this.setAlpha(color._a);
    return this;
  },
  lighten: function lighten() {
    return this._applyModification(_lighten, arguments);
  },
  brighten: function brighten() {
    return this._applyModification(_brighten, arguments);
  },
  darken: function darken() {
    return this._applyModification(_darken, arguments);
  },
  desaturate: function desaturate() {
    return this._applyModification(_desaturate, arguments);
  },
  saturate: function saturate() {
    return this._applyModification(_saturate, arguments);
  },
  greyscale: function greyscale() {
    return this._applyModification(_greyscale, arguments);
  },
  spin: function spin() {
    return this._applyModification(_spin, arguments);
  },
  _applyCombination: function _applyCombination(fn, args) {
    return fn.apply(null, [this].concat([].slice.call(args)));
  },
  analogous: function analogous() {
    return this._applyCombination(_analogous, arguments);
  },
  complement: function complement() {
    return this._applyCombination(_complement, arguments);
  },
  monochromatic: function monochromatic() {
    return this._applyCombination(_monochromatic, arguments);
  },
  splitcomplement: function splitcomplement() {
    return this._applyCombination(_splitcomplement, arguments);
  },
  // Disabled until https://github.com/bgrins/TinyColor/issues/254
  // polyad: function (number) {
  //   return this._applyCombination(polyad, [number]);
  // },
  triad: function triad() {
    return this._applyCombination(polyad, [3]);
  },
  tetrad: function tetrad() {
    return this._applyCombination(polyad, [4]);
  }
};
tinycolor.fromRatio = function(color, opts) {
  if (_typeof(color) == "object") {
    var newColor = {};
    for (var i in color) {
      if (color.hasOwnProperty(i)) {
        if (i === "a") {
          newColor[i] = color[i];
        } else {
          newColor[i] = convertToPercentage(color[i]);
        }
      }
    }
    color = newColor;
  }
  return tinycolor(color, opts);
};
function inputToRGB(color) {
  var rgb = {
    r: 0,
    g: 0,
    b: 0
  };
  var a = 1;
  var s = null;
  var v = null;
  var l = null;
  var ok = false;
  var format = false;
  if (typeof color == "string") {
    color = stringInputToObject(color);
  }
  if (_typeof(color) == "object") {
    if (isValidCSSUnit(color.r) && isValidCSSUnit(color.g) && isValidCSSUnit(color.b)) {
      rgb = rgbToRgb(color.r, color.g, color.b);
      ok = true;
      format = String(color.r).substr(-1) === "%" ? "prgb" : "rgb";
    } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.v)) {
      s = convertToPercentage(color.s);
      v = convertToPercentage(color.v);
      rgb = hsvToRgb(color.h, s, v);
      ok = true;
      format = "hsv";
    } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.l)) {
      s = convertToPercentage(color.s);
      l = convertToPercentage(color.l);
      rgb = hslToRgb(color.h, s, l);
      ok = true;
      format = "hsl";
    }
    if (color.hasOwnProperty("a")) {
      a = color.a;
    }
  }
  a = boundAlpha(a);
  return {
    ok,
    format: color.format || format,
    r: Math.min(255, Math.max(rgb.r, 0)),
    g: Math.min(255, Math.max(rgb.g, 0)),
    b: Math.min(255, Math.max(rgb.b, 0)),
    a
  };
}
function rgbToRgb(r, g, b) {
  return {
    r: bound01(r, 255) * 255,
    g: bound01(g, 255) * 255,
    b: bound01(b, 255) * 255
  };
}
function rgbToHsl(r, g, b) {
  r = bound01(r, 255);
  g = bound01(g, 255);
  b = bound01(b, 255);
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var h, s, l = (max + min) / 2;
  if (max == min) {
    h = s = 0;
  } else {
    var d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h,
    s,
    l
  };
}
function hslToRgb(h, s, l) {
  var r, g, b;
  h = bound01(h, 360);
  s = bound01(s, 100);
  l = bound01(l, 100);
  function hue2rgb(p2, q2, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p2 + (q2 - p2) * 6 * t;
    if (t < 1 / 2) return q2;
    if (t < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - t) * 6;
    return p2;
  }
  if (s === 0) {
    r = g = b = l;
  } else {
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return {
    r: r * 255,
    g: g * 255,
    b: b * 255
  };
}
function rgbToHsv(r, g, b) {
  r = bound01(r, 255);
  g = bound01(g, 255);
  b = bound01(b, 255);
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var h, s, v = max;
  var d = max - min;
  s = max === 0 ? 0 : d / max;
  if (max == min) {
    h = 0;
  } else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h,
    s,
    v
  };
}
function hsvToRgb(h, s, v) {
  h = bound01(h, 360) * 6;
  s = bound01(s, 100);
  v = bound01(v, 100);
  var i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s), mod = i % 6, r = [v, q, p, p, t, v][mod], g = [t, v, v, q, p, p][mod], b = [p, p, t, v, v, q][mod];
  return {
    r: r * 255,
    g: g * 255,
    b: b * 255
  };
}
function rgbToHex(r, g, b, allow3Char) {
  var hex = [pad2(Math.round(r).toString(16)), pad2(Math.round(g).toString(16)), pad2(Math.round(b).toString(16))];
  if (allow3Char && hex[0].charAt(0) == hex[0].charAt(1) && hex[1].charAt(0) == hex[1].charAt(1) && hex[2].charAt(0) == hex[2].charAt(1)) {
    return hex[0].charAt(0) + hex[1].charAt(0) + hex[2].charAt(0);
  }
  return hex.join("");
}
function rgbaToHex(r, g, b, a, allow4Char) {
  var hex = [pad2(Math.round(r).toString(16)), pad2(Math.round(g).toString(16)), pad2(Math.round(b).toString(16)), pad2(convertDecimalToHex(a))];
  if (allow4Char && hex[0].charAt(0) == hex[0].charAt(1) && hex[1].charAt(0) == hex[1].charAt(1) && hex[2].charAt(0) == hex[2].charAt(1) && hex[3].charAt(0) == hex[3].charAt(1)) {
    return hex[0].charAt(0) + hex[1].charAt(0) + hex[2].charAt(0) + hex[3].charAt(0);
  }
  return hex.join("");
}
function rgbaToArgbHex(r, g, b, a) {
  var hex = [pad2(convertDecimalToHex(a)), pad2(Math.round(r).toString(16)), pad2(Math.round(g).toString(16)), pad2(Math.round(b).toString(16))];
  return hex.join("");
}
tinycolor.equals = function(color1, color2) {
  if (!color1 || !color2) return false;
  return tinycolor(color1).toRgbString() == tinycolor(color2).toRgbString();
};
tinycolor.random = function() {
  return tinycolor.fromRatio({
    r: Math.random(),
    g: Math.random(),
    b: Math.random()
  });
};
function _desaturate(color, amount) {
  amount = amount === 0 ? 0 : amount || 10;
  var hsl = tinycolor(color).toHsl();
  hsl.s -= amount / 100;
  hsl.s = clamp01(hsl.s);
  return tinycolor(hsl);
}
function _saturate(color, amount) {
  amount = amount === 0 ? 0 : amount || 10;
  var hsl = tinycolor(color).toHsl();
  hsl.s += amount / 100;
  hsl.s = clamp01(hsl.s);
  return tinycolor(hsl);
}
function _greyscale(color) {
  return tinycolor(color).desaturate(100);
}
function _lighten(color, amount) {
  amount = amount === 0 ? 0 : amount || 10;
  var hsl = tinycolor(color).toHsl();
  hsl.l += amount / 100;
  hsl.l = clamp01(hsl.l);
  return tinycolor(hsl);
}
function _brighten(color, amount) {
  amount = amount === 0 ? 0 : amount || 10;
  var rgb = tinycolor(color).toRgb();
  rgb.r = Math.max(0, Math.min(255, rgb.r - Math.round(255 * -(amount / 100))));
  rgb.g = Math.max(0, Math.min(255, rgb.g - Math.round(255 * -(amount / 100))));
  rgb.b = Math.max(0, Math.min(255, rgb.b - Math.round(255 * -(amount / 100))));
  return tinycolor(rgb);
}
function _darken(color, amount) {
  amount = amount === 0 ? 0 : amount || 10;
  var hsl = tinycolor(color).toHsl();
  hsl.l -= amount / 100;
  hsl.l = clamp01(hsl.l);
  return tinycolor(hsl);
}
function _spin(color, amount) {
  var hsl = tinycolor(color).toHsl();
  var hue = (hsl.h + amount) % 360;
  hsl.h = hue < 0 ? 360 + hue : hue;
  return tinycolor(hsl);
}
function _complement(color) {
  var hsl = tinycolor(color).toHsl();
  hsl.h = (hsl.h + 180) % 360;
  return tinycolor(hsl);
}
function polyad(color, number) {
  if (isNaN(number) || number <= 0) {
    throw new Error("Argument to polyad must be a positive number");
  }
  var hsl = tinycolor(color).toHsl();
  var result = [tinycolor(color)];
  var step = 360 / number;
  for (var i = 1; i < number; i++) {
    result.push(tinycolor({
      h: (hsl.h + i * step) % 360,
      s: hsl.s,
      l: hsl.l
    }));
  }
  return result;
}
function _splitcomplement(color) {
  var hsl = tinycolor(color).toHsl();
  var h = hsl.h;
  return [tinycolor(color), tinycolor({
    h: (h + 72) % 360,
    s: hsl.s,
    l: hsl.l
  }), tinycolor({
    h: (h + 216) % 360,
    s: hsl.s,
    l: hsl.l
  })];
}
function _analogous(color, results, slices) {
  results = results || 6;
  slices = slices || 30;
  var hsl = tinycolor(color).toHsl();
  var part = 360 / slices;
  var ret = [tinycolor(color)];
  for (hsl.h = (hsl.h - (part * results >> 1) + 720) % 360; --results; ) {
    hsl.h = (hsl.h + part) % 360;
    ret.push(tinycolor(hsl));
  }
  return ret;
}
function _monochromatic(color, results) {
  results = results || 6;
  var hsv = tinycolor(color).toHsv();
  var h = hsv.h, s = hsv.s, v = hsv.v;
  var ret = [];
  var modification = 1 / results;
  while (results--) {
    ret.push(tinycolor({
      h,
      s,
      v
    }));
    v = (v + modification) % 1;
  }
  return ret;
}
tinycolor.mix = function(color1, color2, amount) {
  amount = amount === 0 ? 0 : amount || 50;
  var rgb1 = tinycolor(color1).toRgb();
  var rgb2 = tinycolor(color2).toRgb();
  var p = amount / 100;
  var rgba = {
    r: (rgb2.r - rgb1.r) * p + rgb1.r,
    g: (rgb2.g - rgb1.g) * p + rgb1.g,
    b: (rgb2.b - rgb1.b) * p + rgb1.b,
    a: (rgb2.a - rgb1.a) * p + rgb1.a
  };
  return tinycolor(rgba);
};
tinycolor.readability = function(color1, color2) {
  var c1 = tinycolor(color1);
  var c2 = tinycolor(color2);
  return (Math.max(c1.getLuminance(), c2.getLuminance()) + 0.05) / (Math.min(c1.getLuminance(), c2.getLuminance()) + 0.05);
};
tinycolor.isReadable = function(color1, color2, wcag2) {
  var readability = tinycolor.readability(color1, color2);
  var wcag2Parms, out;
  out = false;
  wcag2Parms = validateWCAG2Parms(wcag2);
  switch (wcag2Parms.level + wcag2Parms.size) {
    case "AAsmall":
    case "AAAlarge":
      out = readability >= 4.5;
      break;
    case "AAlarge":
      out = readability >= 3;
      break;
    case "AAAsmall":
      out = readability >= 7;
      break;
  }
  return out;
};
tinycolor.mostReadable = function(baseColor, colorList, args) {
  var bestColor = null;
  var bestScore = 0;
  var readability;
  var includeFallbackColors, level, size;
  args = args || {};
  includeFallbackColors = args.includeFallbackColors;
  level = args.level;
  size = args.size;
  for (var i = 0; i < colorList.length; i++) {
    readability = tinycolor.readability(baseColor, colorList[i]);
    if (readability > bestScore) {
      bestScore = readability;
      bestColor = tinycolor(colorList[i]);
    }
  }
  if (tinycolor.isReadable(baseColor, bestColor, {
    level,
    size
  }) || !includeFallbackColors) {
    return bestColor;
  } else {
    args.includeFallbackColors = false;
    return tinycolor.mostReadable(baseColor, ["#fff", "#000"], args);
  }
};
var names = tinycolor.names = {
  aliceblue: "f0f8ff",
  antiquewhite: "faebd7",
  aqua: "0ff",
  aquamarine: "7fffd4",
  azure: "f0ffff",
  beige: "f5f5dc",
  bisque: "ffe4c4",
  black: "000",
  blanchedalmond: "ffebcd",
  blue: "00f",
  blueviolet: "8a2be2",
  brown: "a52a2a",
  burlywood: "deb887",
  burntsienna: "ea7e5d",
  cadetblue: "5f9ea0",
  chartreuse: "7fff00",
  chocolate: "d2691e",
  coral: "ff7f50",
  cornflowerblue: "6495ed",
  cornsilk: "fff8dc",
  crimson: "dc143c",
  cyan: "0ff",
  darkblue: "00008b",
  darkcyan: "008b8b",
  darkgoldenrod: "b8860b",
  darkgray: "a9a9a9",
  darkgreen: "006400",
  darkgrey: "a9a9a9",
  darkkhaki: "bdb76b",
  darkmagenta: "8b008b",
  darkolivegreen: "556b2f",
  darkorange: "ff8c00",
  darkorchid: "9932cc",
  darkred: "8b0000",
  darksalmon: "e9967a",
  darkseagreen: "8fbc8f",
  darkslateblue: "483d8b",
  darkslategray: "2f4f4f",
  darkslategrey: "2f4f4f",
  darkturquoise: "00ced1",
  darkviolet: "9400d3",
  deeppink: "ff1493",
  deepskyblue: "00bfff",
  dimgray: "696969",
  dimgrey: "696969",
  dodgerblue: "1e90ff",
  firebrick: "b22222",
  floralwhite: "fffaf0",
  forestgreen: "228b22",
  fuchsia: "f0f",
  gainsboro: "dcdcdc",
  ghostwhite: "f8f8ff",
  gold: "ffd700",
  goldenrod: "daa520",
  gray: "808080",
  green: "008000",
  greenyellow: "adff2f",
  grey: "808080",
  honeydew: "f0fff0",
  hotpink: "ff69b4",
  indianred: "cd5c5c",
  indigo: "4b0082",
  ivory: "fffff0",
  khaki: "f0e68c",
  lavender: "e6e6fa",
  lavenderblush: "fff0f5",
  lawngreen: "7cfc00",
  lemonchiffon: "fffacd",
  lightblue: "add8e6",
  lightcoral: "f08080",
  lightcyan: "e0ffff",
  lightgoldenrodyellow: "fafad2",
  lightgray: "d3d3d3",
  lightgreen: "90ee90",
  lightgrey: "d3d3d3",
  lightpink: "ffb6c1",
  lightsalmon: "ffa07a",
  lightseagreen: "20b2aa",
  lightskyblue: "87cefa",
  lightslategray: "789",
  lightslategrey: "789",
  lightsteelblue: "b0c4de",
  lightyellow: "ffffe0",
  lime: "0f0",
  limegreen: "32cd32",
  linen: "faf0e6",
  magenta: "f0f",
  maroon: "800000",
  mediumaquamarine: "66cdaa",
  mediumblue: "0000cd",
  mediumorchid: "ba55d3",
  mediumpurple: "9370db",
  mediumseagreen: "3cb371",
  mediumslateblue: "7b68ee",
  mediumspringgreen: "00fa9a",
  mediumturquoise: "48d1cc",
  mediumvioletred: "c71585",
  midnightblue: "191970",
  mintcream: "f5fffa",
  mistyrose: "ffe4e1",
  moccasin: "ffe4b5",
  navajowhite: "ffdead",
  navy: "000080",
  oldlace: "fdf5e6",
  olive: "808000",
  olivedrab: "6b8e23",
  orange: "ffa500",
  orangered: "ff4500",
  orchid: "da70d6",
  palegoldenrod: "eee8aa",
  palegreen: "98fb98",
  paleturquoise: "afeeee",
  palevioletred: "db7093",
  papayawhip: "ffefd5",
  peachpuff: "ffdab9",
  peru: "cd853f",
  pink: "ffc0cb",
  plum: "dda0dd",
  powderblue: "b0e0e6",
  purple: "800080",
  rebeccapurple: "663399",
  red: "f00",
  rosybrown: "bc8f8f",
  royalblue: "4169e1",
  saddlebrown: "8b4513",
  salmon: "fa8072",
  sandybrown: "f4a460",
  seagreen: "2e8b57",
  seashell: "fff5ee",
  sienna: "a0522d",
  silver: "c0c0c0",
  skyblue: "87ceeb",
  slateblue: "6a5acd",
  slategray: "708090",
  slategrey: "708090",
  snow: "fffafa",
  springgreen: "00ff7f",
  steelblue: "4682b4",
  tan: "d2b48c",
  teal: "008080",
  thistle: "d8bfd8",
  tomato: "ff6347",
  turquoise: "40e0d0",
  violet: "ee82ee",
  wheat: "f5deb3",
  white: "fff",
  whitesmoke: "f5f5f5",
  yellow: "ff0",
  yellowgreen: "9acd32"
};
var hexNames = tinycolor.hexNames = flip(names);
function flip(o) {
  var flipped = {};
  for (var i in o) {
    if (o.hasOwnProperty(i)) {
      flipped[o[i]] = i;
    }
  }
  return flipped;
}
function boundAlpha(a) {
  a = parseFloat(a);
  if (isNaN(a) || a < 0 || a > 1) {
    a = 1;
  }
  return a;
}
function bound01(n, max) {
  if (isOnePointZero(n)) n = "100%";
  var processPercent = isPercentage(n);
  n = Math.min(max, Math.max(0, parseFloat(n)));
  if (processPercent) {
    n = parseInt(n * max, 10) / 100;
  }
  if (Math.abs(n - max) < 1e-6) {
    return 1;
  }
  return n % max / parseFloat(max);
}
function clamp01(val) {
  return Math.min(1, Math.max(0, val));
}
function parseIntFromHex(val) {
  return parseInt(val, 16);
}
function isOnePointZero(n) {
  return typeof n == "string" && n.indexOf(".") != -1 && parseFloat(n) === 1;
}
function isPercentage(n) {
  return typeof n === "string" && n.indexOf("%") != -1;
}
function pad2(c) {
  return c.length == 1 ? "0" + c : "" + c;
}
function convertToPercentage(n) {
  if (n <= 1) {
    n = n * 100 + "%";
  }
  return n;
}
function convertDecimalToHex(d) {
  return Math.round(parseFloat(d) * 255).toString(16);
}
function convertHexToDecimal(h) {
  return parseIntFromHex(h) / 255;
}
var matchers = (function() {
  var CSS_INTEGER = "[-\\+]?\\d+%?";
  var CSS_NUMBER = "[-\\+]?\\d*\\.\\d+%?";
  var CSS_UNIT = "(?:" + CSS_NUMBER + ")|(?:" + CSS_INTEGER + ")";
  var PERMISSIVE_MATCH3 = "[\\s|\\(]+(" + CSS_UNIT + ")[,|\\s]+(" + CSS_UNIT + ")[,|\\s]+(" + CSS_UNIT + ")\\s*\\)?";
  var PERMISSIVE_MATCH4 = "[\\s|\\(]+(" + CSS_UNIT + ")[,|\\s]+(" + CSS_UNIT + ")[,|\\s]+(" + CSS_UNIT + ")[,|\\s]+(" + CSS_UNIT + ")\\s*\\)?";
  return {
    CSS_UNIT: new RegExp(CSS_UNIT),
    rgb: new RegExp("rgb" + PERMISSIVE_MATCH3),
    rgba: new RegExp("rgba" + PERMISSIVE_MATCH4),
    hsl: new RegExp("hsl" + PERMISSIVE_MATCH3),
    hsla: new RegExp("hsla" + PERMISSIVE_MATCH4),
    hsv: new RegExp("hsv" + PERMISSIVE_MATCH3),
    hsva: new RegExp("hsva" + PERMISSIVE_MATCH4),
    hex3: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
    hex6: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/,
    hex4: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
    hex8: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/
  };
})();
function isValidCSSUnit(color) {
  return !!matchers.CSS_UNIT.exec(color);
}
function stringInputToObject(color) {
  color = color.replace(trimLeft, "").replace(trimRight, "").toLowerCase();
  var named = false;
  if (names[color]) {
    color = names[color];
    named = true;
  } else if (color == "transparent") {
    return {
      r: 0,
      g: 0,
      b: 0,
      a: 0,
      format: "name"
    };
  }
  var match;
  if (match = matchers.rgb.exec(color)) {
    return {
      r: match[1],
      g: match[2],
      b: match[3]
    };
  }
  if (match = matchers.rgba.exec(color)) {
    return {
      r: match[1],
      g: match[2],
      b: match[3],
      a: match[4]
    };
  }
  if (match = matchers.hsl.exec(color)) {
    return {
      h: match[1],
      s: match[2],
      l: match[3]
    };
  }
  if (match = matchers.hsla.exec(color)) {
    return {
      h: match[1],
      s: match[2],
      l: match[3],
      a: match[4]
    };
  }
  if (match = matchers.hsv.exec(color)) {
    return {
      h: match[1],
      s: match[2],
      v: match[3]
    };
  }
  if (match = matchers.hsva.exec(color)) {
    return {
      h: match[1],
      s: match[2],
      v: match[3],
      a: match[4]
    };
  }
  if (match = matchers.hex8.exec(color)) {
    return {
      r: parseIntFromHex(match[1]),
      g: parseIntFromHex(match[2]),
      b: parseIntFromHex(match[3]),
      a: convertHexToDecimal(match[4]),
      format: named ? "name" : "hex8"
    };
  }
  if (match = matchers.hex6.exec(color)) {
    return {
      r: parseIntFromHex(match[1]),
      g: parseIntFromHex(match[2]),
      b: parseIntFromHex(match[3]),
      format: named ? "name" : "hex"
    };
  }
  if (match = matchers.hex4.exec(color)) {
    return {
      r: parseIntFromHex(match[1] + "" + match[1]),
      g: parseIntFromHex(match[2] + "" + match[2]),
      b: parseIntFromHex(match[3] + "" + match[3]),
      a: convertHexToDecimal(match[4] + "" + match[4]),
      format: named ? "name" : "hex8"
    };
  }
  if (match = matchers.hex3.exec(color)) {
    return {
      r: parseIntFromHex(match[1] + "" + match[1]),
      g: parseIntFromHex(match[2] + "" + match[2]),
      b: parseIntFromHex(match[3] + "" + match[3]),
      format: named ? "name" : "hex"
    };
  }
  return false;
}
function validateWCAG2Parms(parms) {
  var level, size;
  parms = parms || {
    level: "AA",
    size: "small"
  };
  level = (parms.level || "AA").toUpperCase();
  size = (parms.size || "small").toLowerCase();
  if (level !== "AA" && level !== "AAA") {
    level = "AA";
  }
  if (size !== "small" && size !== "large") {
    size = "small";
  }
  return {
    level,
    size
  };
}

// code/buildings.js
var rule = "Stack narrow facades at random offsets inside a common frame.";
var physics = "Wind shear";
var parameter = {
  label: "Floor spacing",
  min: 16,
  max: 52,
  initial: 30
};
var gesture = "Tap a lit window to shatter the glass.";
function draw({ touch, context, rng, time = 0, detail = 30 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500, height = 500;
  {
    let drawBuilding = function(v) {
      context.save();
      const shear = time ? 0.045 * Math.sin(1.6 * time + v * 0.02) * (1 - v / 500) : 0;
      context.transform(1, 0, shear, 1, -height * shear, 0);
      var h = border + rng() * (width - border * 2);
      var w = 90 + v / 3;
      var g = detail + v / 6;
      context.fillStyle = tinycolor("#000").lighten(Math.min(80 - v / height * 100, 30)).toString();
      context.beginPath();
      context.rect(h, v, w, height);
      context.fill();
      touch?.targets.push({ left: h, top: v, w, shear });
      var wndws = 3 + Math.floor(random() * 5);
      for (var x = 0; x < height / g; x++) {
        context.save();
        context.translate(h + g / 3, v + x * g + g / 3);
        var bw = w - g / 3 * 2;
        var bh = g / 3 * 2;
        context.beginPath();
        var clw = ["#fddfdf", "#fcf7de", "#f0defd"];
        for (var y = 0; y < wndws; y++) {
          context.fillStyle = clw[Math.floor(random() * clw.length)];
          context.beginPath();
          const left = y * bw / wndws + bw / 40, w2 = bw / wndws - bw / 20;
          const id = [v, x, y].join("-");
          touch?.targets.push({
            id,
            left: h + g / 3 + left,
            top: v + x * g + g / 3,
            w: w2,
            h: bh,
            shear
          });
          if (touch?.data[id]) {
            context.save();
            context.translate(left, 0);
            glass(context, touch.data[id], w2, bh);
            context.restore();
          } else {
            context.rect(left, 0, w2, bh);
            context.fill();
          }
        }
        context.restore();
      }
      context.restore();
    };
    var border = 20;
    context.save();
    context.fillStyle = "#5c54a4";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "red";
    context.fillStyle = "#aaa";
    if (touch)
      touch.pick = (u, v) => {
        if (Math.min(u, v, 500 - u, 500 - v) < 20) return;
        const t = touch.targets.findLast((t2) => {
          const x = u - (v - 500) * t2.shear - t2.left;
          return x >= 0 && x < t2.w && v >= t2.top && v < t2.top + (t2.h ?? 500);
        });
        if (!t?.id || touch.data[t.id]) return;
        const pane = touch.data[t.id] = {
          x: u - (v - 500) * t.shear - t.left,
          y: v - t.top,
          age: 0
        };
        touch.run(t.id, (dt) => (pane.age += dt) < 1.6);
        return {};
      };
    drawBuilding(30);
    drawBuilding(170);
    drawBuilding(300);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
function glass(c, p, w, h) {
  const tint = c.fillStyle;
  c.fillStyle = "#10111c";
  c.fillRect(0, 0, w, h);
  const rim = [
    [0, 0],
    [w * 0.31, 0],
    [w * 0.78, 0],
    [w, 0],
    [w, h * 0.27],
    [w, h * 0.81],
    [w, h],
    [w * 0.53, h],
    [w * 0.14, h],
    [0, h],
    [0, h * 0.58],
    [0, h * 0.21]
  ];
  for (let i = 0; i < rim.length; i++) {
    const [x, y] = rim[i], [a, b] = rim[(i + 1) % rim.length];
    const dx = (x + a) / 2 - p.x, dy = (y + b) / 2 - p.y;
    const f = 0.56 + 0.22 * Math.sin(i * 21 + p.x);
    c.fillStyle = tint;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.lineTo(p.x + dx * f, p.y + dy * f);
    c.fill();
    const t = Math.max(0, p.age - 0.065 - 0.015 * (i % 4));
    if (t > 1.4) continue;
    c.save();
    c.translate(p.x + dx * t * 4, p.y + (dy * 4 - 58) * t + 430 * t * t);
    c.rotate(t * (i % 2 ? 5 : -6));
    c.scale(Math.cos(t * (6 + i)), 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(x - p.x, y - p.y);
    c.lineTo(a - p.x, b - p.y);
    c.closePath();
    c.globalAlpha = 0.84;
    c.fill();
    c.strokeStyle = t ? "#fff" : "#536070";
    c.lineWidth = 0.65;
    c.stroke();
    c.restore();
  }
}

// code/clip-squares.js
var clip_squares_exports = {};
__export(clip_squares_exports, {
  default: () => draw2,
  gesture: () => gesture2,
  parameter: () => parameter2,
  physics: () => physics2,
  rule: () => rule2
});
var rule2 = "Clip circles, squares and triangles to individual tiles.";
var physics2 = "Gravity and rebound";
var parameter2 = {
  label: "Tiles per side",
  min: 2,
  max: 14,
  initial: 5
};
var gesture2 = "Press a tile to flip it and set off a domino wave.";
function draw2({ touch, context, rng, time = 0, detail = 5 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741"
    ];
    var numSquares = detail;
    var border = 20;
    context.lineWidth = 4;
    var squareWidth = (width - border * 2) / numSquares;
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        context.save();
        context.translate(x * squareWidth + border, y * squareWidth + border);
        let region = new Path2D();
        region.rect(0, 0, squareWidth, squareWidth);
        context.clip(region);
        if (p) {
          const delay = 0.09 * (Math.abs(x - Math.floor((p.x - 20) / squareWidth)) + Math.abs(y - Math.floor((p.y - 20) / squareWidth)));
          const phase = Math.max(0, Math.min(1, (p.age - delay) * 2.5));
          if (phase > 0 && phase < 1) {
            context.translate(squareWidth / 2, 0);
            context.scale(Math.cos(phase * Math.PI * 2), 1);
            context.translate(-squareWidth / 2, 0);
          }
        }
        if (time) {
          const phase = (time * 0.75 + x * 0.17 + y * 0.23) % 1;
          const rise = 4 * phase * (1 - phase);
          context.translate(squareWidth * 0.15, squareWidth * 0.3 * (1 - rise));
          context.scale(0.7, 0.7);
        }
        context.fillStyle = clr[Math.floor(clr.length * random())];
        var z = Math.floor(random() * 6) + 1;
        if (z == 1) {
          context.beginPath();
          context.arc(
            squareWidth / 2,
            squareWidth / 2,
            squareWidth / 2,
            0,
            Math.PI * 2,
            false
          );
          context.fill();
        } else if (z == 2) {
          context.beginPath();
          context.fillRect(0, 0, squareWidth, squareWidth);
        } else if (z == 3) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        } else if (z == 4) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        } else if (z == 5) {
          context.save();
          context.translate(squareWidth / 2, squareWidth / 2);
          context.rotate(Math.PI / 2);
          context.moveTo(0, 1 - squareWidth / 2);
          context.lineTo(1 - squareWidth / 2, squareWidth / 2);
          context.lineTo(squareWidth / 2, squareWidth / 2);
          context.fill();
          context.restore();
        }
        context.restore();
      }
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/cranes.js
var cranes_exports = {};
__export(cranes_exports, {
  default: () => draw3,
  gesture: () => gesture3,
  parameter: () => parameter3,
  physics: () => physics3,
  rule: () => rule3
});
var rule3 = "Brace each mast with alternating diagonals. Longer cables make slower pendulums.";
var parameter3 = {
  label: "Cable length",
  min: 50,
  max: 185,
  initial: 115
};
var physics3 = "Suspended loads";
var gesture3 = "Grab a load, lift it to slacken the cable, then let go.";
function draw3({
  touch,
  context: c,
  rng,
  time = 0,
  detail = 115
}) {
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
      c.lineTo(length * i / count, i % 2 * width);
    c.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const x = 70 + 165 * i, top = 64 + i * 72 + rng() * 45;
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
    const angle = time ? 0.22 * Math.sin(time * Math.sqrt(680 / length) + i) : 0;
    let hook = x + 83 + length * Math.sin(angle), y = top + length * Math.cos(angle);
    const anchor = x + 83;
    const body = touch?.data[i];
    if (body) {
      const blend = time && body.age ? Math.max(0, Math.min(1, (body.age - 2) / 4)) : 0;
      const theta = Math.atan2(body.x, body.y) * (1 - blend) + angle * blend;
      const radius = Math.hypot(body.x, body.y);
      hook = anchor + radius * Math.sin(theta);
      y = top + radius * Math.cos(theta);
    }
    touch?.targets.push({ i, anchor, top, hook, y, length });
    c.beginPath();
    c.moveTo(anchor, top);
    const slack = length - Math.hypot(hook - anchor, y - top);
    if (slack > 0.1)
      c.quadraticCurveTo(
        (anchor + hook) / 2 + Math.sqrt(slack * length) * 0.5,
        (top + y) / 2 + Math.sqrt(slack * length),
        hook,
        y
      );
    else c.lineTo(hook, y);
    c.stroke();
    c.fillStyle = ["#f8cb48", "#f8653f", "#f1faf5"][i];
    c.fillRect(hook - 19, y, 38, 27);
    c.strokeRect(hook - 19, y, 38, 27);
  }
  if (touch)
    touch.pick = (x, y) => {
      const t = touch.targets.findLast(
        (t2) => Math.abs(t2.hook - x) < 22 && y >= t2.y - 4 && y <= t2.y + 31
      );
      if (!t) return;
      const { anchor, top, hook, length, i } = t;
      const b = touch.data[i] = {
        x: hook - anchor,
        y: t.y - top,
        vx: 0,
        vy: 0
      };
      touch.tasks.delete(i);
      let last = performance.now();
      function constrain() {
        const d = Math.hypot(b.x, b.y);
        if (d <= length) return;
        const nx = b.x / d, ny = b.y / d;
        b.x = nx * length;
        b.y = ny * length;
        const out = Math.max(0, b.vx * nx + b.vy * ny);
        b.vx -= out * nx;
        b.vy -= out * ny;
      }
      return {
        move(u, v) {
          const dt = Math.max(0.016, (performance.now() - last) / 1e3);
          last = performance.now();
          const ox = b.x, oy = b.y;
          b.x = hook - anchor + u - x;
          b.y = t.y - top + v - y;
          constrain();
          b.vx = Math.max(-340, Math.min(340, (b.x - ox) / dt));
          b.vy = Math.max(-340, Math.min(340, (b.y - oy) / dt));
        },
        end() {
          if (performance.now() - last > 90) b.vx = b.vy = 0;
          b.age = 0;
          touch.run(i, (dt) => {
            b.age += dt;
            b.vy += 680 * dt;
            b.vx *= Math.exp(-0.82 * dt);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            constrain();
            if (b.age > 6 && Math.abs(b.x) + Math.abs(b.vx) + Math.abs(length - b.y) < 0.4) {
              delete touch.data[i];
              return false;
            }
            return true;
          });
        }
      };
    };
  c.strokeStyle = "#3c3c3b";
  c.lineWidth = 20;
  c.strokeRect(10, 10, 480, 480);
}

// code/dandylion.js
var dandylion_exports = {};
__export(dandylion_exports, {
  default: () => draw4,
  gesture: () => gesture4,
  parameter: () => parameter4,
  physics: () => physics4,
  rule: () => rule4
});
var rule4 = "Scatter fine rays between two radii around a flower head.";
var physics4 = "Gusts on seed heads";
var parameter4 = {
  label: "Stem count",
  min: 15,
  max: 180,
  initial: 110
};
var gesture4 = "Pull a black seed tuft away from the flower and release it.";
function draw4({ touch, context, rng, time = 0, detail = 110 }) {
  var random = rng;
  function random() {
    var simplex = new simplex_noise_default(random);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const width = 500, height = 500;
  {
    let drawPuf = function(context2, radHigh2, radLow2, originX, originY, repeat, color, callback) {
      context2.strokeStyle = color;
      while (repeat > 0) {
        var rad = radLow2 + random() * (radHigh2 - radLow2);
        var ang = random() * Math.PI * 2;
        var x = rad * Math.cos(ang);
        if (time)
          x += rad * rad / 1600 * (Math.sin(2 * time + ang * 0.4) + 0.35 * Math.sin(5 * time + ang));
        var y = rad * Math.sin(ang);
        const main = radHigh2 === 200;
        const seed = main && touch?.data[repeat];
        if (main && !seed)
          touch?.targets.push({ x: 250 + x, y: 250 + y, id: repeat });
        context2.save();
        context2.translate(originX, originY);
        context2.beginPath();
        if (seed) {
          context2.translate(seed.x - 250, seed.y - 250);
          context2.rotate(seed.angle);
          context2.translate(-x, -y);
        }
        if (seed) context2.moveTo(x * 0.86, y * 0.86);
        else context2.moveTo(0, 0);
        context2.lineTo(x, y);
        context2.closePath();
        context2.stroke();
        context2.restore();
        if (seed) {
          context2.save();
          context2.translate(seed.x, seed.y);
          context2.rotate(seed.angle);
          context2.translate(-250 - x, -250 - y);
        }
        callback(x, y, repeat);
        if (seed) context2.restore();
        repeat--;
      }
    };
    var radLow = 100;
    var radHigh = 200;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    if (touch)
      touch.pick = (x, y) => {
        const nearest = touch.targets.map((t) => ({ ...t, d: Math.hypot(x - t.x, y - t.y) })).sort((a, b) => a.d - b.d)[0];
        if (!nearest || nearest.d > 25) return;
        const seed = touch.data[nearest.id] = {
          x: nearest.x,
          y: nearest.y,
          angle: 0
        };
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
                seed.y = 2e3;
                return false;
              }
              return true;
            });
          }
        };
      };
    const base = context.getTransform();
    drawPuf(
      context,
      radHigh,
      radLow,
      width / 2,
      height / 2,
      detail,
      "#ffc100",
      function(x, y, detailIndex) {
        drawPuf(
          context,
          radHigh / 10,
          radLow / 10,
          width / 2 + x,
          height / 2 + y,
          10,
          "black",
          function(x2, y2) {
            if (touch?.data[detailIndex]) context.save();
            if (touch?.data[detailIndex]) context.setTransform(base);
            drawPuf(
              context,
              radHigh / 10,
              radLow / 10,
              width / 2 + x2,
              height / 2 + y2,
              3,
              "#ffc100",
              function() {
              }
            );
            if (touch?.data[detailIndex]) {
              context.restore();
              context.strokeStyle = "#ffc100";
            }
          }
        );
      }
    );
  }
}

// code/first.js
var first_exports = {};
__export(first_exports, {
  default: () => draw5,
  gesture: () => gesture5,
  parameter: () => parameter5,
  physics: () => physics5,
  rule: () => rule5
});
var rule5 = "Walk a triangular lattice one segment at a time.";
var parameter5 = { label: "Step length", min: 4, max: 50, initial: 20 };
var physics5 = "Tension along a chain";
var gesture5 = "Pull the chain sideways and let the links recoil.";
function draw5({ touch, context, rng, time = 0, detail = 20 }) {
  var random = rng;
  var lineLength = detail;
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.translate(width / 2, 0);
    context.strokeStyle = "black";
    context.moveTo(0, 0);
    var lx, ly;
    for (var z = 0; z < 100; z++) {
      var simplex = new simplex_noise_default(random);
      var r = simplex.noise2D(6, 0.9);
      var x, y;
      if (Math.abs(r) < 0.33 && ly != 0 || lx != 0 && ly != 0) {
        if (r > 0) x = lineLength;
        else x = -1 * lineLength;
        y = 0;
      } else if (Math.abs(r) < 0.66 && lx != lineLength * Math.cos(Math.PI * 2 / 3)) {
        if (lx < 0) {
          x = lineLength * Math.cos(Math.PI * 2 / 3);
          y = lineLength * Math.sin(Math.PI * 2 / 3);
        } else {
          x = lineLength * Math.cos(Math.PI * 2 / 6);
          y = lineLength * Math.sin(Math.PI * 2 / 6);
        }
      } else {
        if (lx < 0) {
          x = lineLength * Math.cos(Math.PI * 2 / 3 * 2);
          y = lineLength * Math.sin(Math.PI * 2 / 3 * 2);
        } else {
          x = lineLength * Math.cos(Math.PI * 2 / 6 * -1);
          y = lineLength * Math.sin(Math.PI * 2 / 6 * -1);
        }
      }
      lx = x;
      ly = y;
      if (time) x += 1.7 * Math.sin(3 * time - z * 0.2);
      if (p) {
        const end = touch.point(context, x, y);
        const weight = Math.exp(-(((end.y - p.y) / 95) ** 2)) * p.strength;
        context.lineTo(x + weight * (p.dx + 18), y + weight * p.dy);
      } else context.lineTo(x, y);
      context.translate(x, y);
    }
    context.stroke();
  }
}

// code/grid.js
var grid_exports = {};
__export(grid_exports, {
  default: () => draw6,
  gesture: () => gesture6,
  parameter: () => parameter6,
  physics: () => physics6,
  rule: () => rule6
});
var rule6 = "Repeat a short angular stroke along a measured grid.";
var physics6 = "Vanes in a travelling gust";
var parameter6 = { label: "Grid pitch", min: 20, max: 72, initial: 40 };
var gesture6 = "Sweep a vortex through the vanes.";
function draw6({ touch, context, rng, time = 0, detail = 40 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.fillStyle = "white";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.fillRect(0, 0, width, width);
    context.save();
    var space = detail;
    var b = [0, 9];
    for (var x = 0; x < width / space; x++) {
      for (var y = 0; y < width / space; y++) {
        var d = Math.sqrt(Math.pow(x - 0, 2) + Math.pow(y - 0, 2));
        if (d > b[0] && d < b[1])
          context.fillStyle = ["#c2d2da", "#7cb6d1"][Math.floor(random() * 2)];
        else
          context.fillStyle = ["#4a624c", "#36503b", "#0f2c11"][Math.floor(random() * 3)];
        context.save();
        context.translate(x * space, y * space);
        if (p) {
          const dx = p.x + p.dx - x * space, dy = p.y + p.dy - y * space;
          context.rotate(
            p.strength * Math.exp(-(dx * dx + dy * dy) / 17e3) * (2.8 + Math.sin(p.age * 5))
          );
        }
        if (time)
          context.rotate(0.72 * Math.sin(2.5 * time - 0.55 * x - 0.25 * y));
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(space / 3, space / 6);
        context.lineTo(space / 2, space / 2);
        context.lineTo(space / 6, space / 3);
        context.lineTo(0, 0);
        context.fill();
        context.restore();
      }
    }
    for (var x = 0; x < width / space; x++) {
      for (var y = 0; y < width / space; y++) {
        var d = Math.sqrt(Math.pow(x - 0, 2) + Math.pow(y - 0, 2));
        if (d > b[0] && d < b[1])
          context.fillStyle = ["#c2d2da", "#7cb6d1"][Math.floor(random() * 2)];
        else
          context.fillStyle = ["#4a624c", "#36503b", "#0f2c11"][Math.floor(random() * 3)];
        context.save();
        context.translate(x * space - space / 2, y * space - space / 20);
        if (p) {
          const dx = p.x + p.dx - x * space, dy = p.y + p.dy - y * space;
          context.rotate(
            p.strength * Math.exp(-(dx * dx + dy * dy) / 17e3) * (2.8 + Math.sin(p.age * 5))
          );
        }
        if (time)
          context.rotate(0.72 * Math.sin(2.5 * time - 0.55 * x - 0.25 * y));
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(space / 3, 1 - space / 6);
        context.lineTo(space / 2, 1 - space / 2);
        context.lineTo(space / 6, 1 - space / 3);
        context.lineTo(0, 0);
        context.fill();
        context.restore();
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/hole.js
var hole_exports = {};
__export(hole_exports, {
  default: () => draw7,
  gesture: () => gesture7,
  parameter: () => parameter7,
  physics: () => physics7,
  rule: () => rule7
});
var rule7 = "Lighten tilted tiles as their distance to the centre falls.";
var physics7 = "Radial pressure wave";
var parameter7 = {
  label: "Field radius",
  min: 80,
  max: 340,
  initial: 200
};
var gesture7 = "Drag a gravity well through the tiles.";
function draw7({ touch, context, rng, time = 0, detail = 200 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.save();
    context.translate(20, 20);
    var pxD = 40;
    var ar = [];
    for (var y = 0; y < height / pxD; y++) {
      var br = [];
      for (var x = 0; x < width / pxD; x++) {
        var pix = [111, 78, 2];
        br.push("rgb(" + pix[0] + "," + pix[1] + "," + pix[2] + ")");
      }
      ar.push(br);
    }
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    for (var y = 0; y < ar.length; y++) {
      for (var x = 0; x < ar[y].length; x++) {
        var xPos = x * pxD + pxD / 2;
        var yPos = y * pxD + pxD / 2;
        var padding = 0;
        var d = Math.sqrt(
          Math.pow(xPos + pxD - width / 2, 2) + Math.pow(yPos + pxD - width / 2, 2)
        );
        var w = detail;
        var s = 25;
        if (d > w) {
          d = w;
        }
        var c = tinycolor("#000");
        context.fillStyle = c.lighten((w - d) / w * 100).toString();
        context.save();
        context.translate(
          xPos + (w - d) / w * random() * s,
          yPos + (w - d) / w * random() * s
        );
        if (p) {
          const dx = p.x + p.dx - xPos - 20, dy = p.y + p.dy - yPos - 20;
          const f = p.strength * Math.exp(-(dx * dx + dy * dy) / 24e3);
          context.translate(dx * f * 0.83, dy * f * 0.83);
          context.scale(1 - 0.68 * f, 1 - 0.68 * f);
        }
        if (time)
          context.rotate(0.52 * Math.sin(d * 0.06 - time * 4) * (1 - d / w));
        if (d < w) {
          context.rotate(Math.PI * 2 + (w - d) / w * Math.PI * random());
        }
        context.fillRect(
          0 - pxD / 2 + padding,
          0 - pxD / 2 + padding,
          pxD - padding * 2,
          pxD - padding * 2
        );
        context.restore();
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/image-process.js
var image_process_exports = {};
__export(image_process_exports, {
  default: () => draw8,
  gesture: () => gesture8,
  parameter: () => parameter8,
  physics: () => physics8,
  rule: () => rule8
});
var rule8 = "Sample a generated sunset and turn each tile by its brightness.";
var parameter8 = { label: "Tile size", min: 5, max: 40, initial: 12 };
var physics8 = "Refraction in the shallows";
var gesture8 = "Lift the sun and release it into the water.";
function draw8({ touch, context, rng, time = 0, detail = 12 }) {
  const width = 500, height = 500;
  {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    ctx.canvas.width = ctx.canvas.height = 500;
    ctx.fillStyle = "#518aa1";
    ctx.fillRect(0, 0, 500, 500);
    ctx.fillStyle = "#f5bd45";
    ctx.beginPath();
    const sunX = 120 + 260 * rng();
    const sun = touch && (touch.data.sun ??= { y: 200, age: 10 });
    if (touch)
      touch.pick = (x2, y2) => {
        if (y2 > 280 || Math.hypot(x2 - sunX, y2 - sun.y) > 116) return;
        touch.tasks.delete("sun");
        const start = sun.y;
        sun.age = 10;
        return {
          move(u, v) {
            sun.y = Math.max(16, Math.min(200, start + v - y2));
          },
          end() {
            let speed = 0, wet = false;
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
          }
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
        const py = 280 - (150 + 92 * Math.sin(i * 27)) * sun.force * t + 235 * t * t;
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
          1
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
          const wave = Math.cos(r * 0.095 - 16 * sun.age) * Math.exp(-(((r - 50 - 185 * sun.age) / 64) ** 2) - sun.age) * sun.force;
          context.translate(0, wave * 22);
          context.rotate(wave);
        }
        if (time && y * pxD >= 270) {
          const phase = x * 0.43 + y * 0.8 - 3 * time;
          context.translate(
            pxD * 0.26 * Math.sin(phase),
            pxD * 0.18 * Math.cos(phase)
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

// code/lilly.js
var lilly_exports = {};
__export(lilly_exports, {
  default: () => draw9,
  gesture: () => gesture9,
  parameter: () => parameter9,
  physics: () => physics9,
  rule: () => rule9
});

// src/bodies.js
function bodies(touch, water = false) {
  const list = touch.data.list ??= [];
  const walls = [];
  let index = 0;
  function contain(b) {
    const r = water ? 20 : 0;
    b.x = Math.max(r + b.w * 0.55, Math.min(500 - r - b.w * 0.55, b.x));
    b.y = Math.max((water ? 167 : 0) + b.h, Math.min(500 - r - b.h, b.y));
    for (const [x, y, w, h] of walls) {
      const dx = b.x - Math.max(x, Math.min(x + w, b.x)), dy = b.y - Math.max(y, Math.min(y + h, b.y));
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < b.w) {
        b.x += dx * (b.w / d - 1);
        b.y += dy * (b.w / d - 1);
      }
    }
  }
  function resolve(held) {
    for (let pass = 0; pass < 5; pass++) {
      for (const a of list) {
        if (!a.active) continue;
        contain(a);
        for (const b of list) {
          if (a === b || b.hidden) continue;
          const w = a.w + b.w, h = a.h + b.h;
          const dx = (b.x - a.x) / w, dy = (b.y - a.y) / h;
          const d = Math.hypot(dx, dy);
          if (d >= 1 || d === 0) continue;
          b.active = true;
          const k = a === held ? 1 : b === held ? 0 : 0.5;
          const nx = dx / d, ny = dy / d;
          const impulse = Math.max(0, (a.vx - b.vx) * nx / w + (a.vy - b.vy) * ny / h) * (water ? 1.36 : 1);
          for (const [body, f] of [
            [a, k - 1],
            [b, k]
          ]) {
            body.x += f * nx * w * (1 - d);
            body.y += f * ny * h * (1 - d);
            body.vx += f * nx * w * impulse;
            body.vy += f * ny * h * impulse;
          }
        }
      }
    }
  }
  touch.pick = (x, y) => {
    const b = list.findLast(
      (o) => !o.hidden && Math.hypot((x - o.px) / (o.w + 3), (y - o.py) / (o.h + 5)) <= 1
    );
    if (!b) return;
    b.active = true;
    const ox = b.x, oy = b.y;
    let last = performance.now();
    function drift(held) {
      touch.run("drift", (dt) => {
        let moving = false;
        for (const o of list)
          if (o.active && o !== held) {
            const drag = Math.exp(-(water ? 1.9 : 10) * dt);
            o.vx *= drag;
            o.vy *= drag;
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            moving ||= Math.hypot(o.vx, o.vy) > 0.6;
          }
        resolve(held);
        return moving;
      });
    }
    b.vx = b.vy = 0;
    drift(b);
    return {
      move(u, v) {
        const dt = Math.max(0.016, (performance.now() - last) / 1e3);
        last = performance.now();
        const dx = ox + u - x - b.x, dy = oy + v - y - b.y;
        const steps = Math.ceil(Math.hypot(dx, dy) / 3);
        const speed = Math.max(dt, Math.hypot(dx, dy) / (water ? 156 : 90));
        b.vx = dx / speed;
        b.vy = dy / speed;
        for (let i = 0; i < steps; i++) {
          b.x += dx / steps;
          b.y += dy / steps;
          resolve(b);
        }
        drift(b);
      },
      end() {
        if (!water || performance.now() - last > 100) b.vx = b.vy = 0;
        drift(null);
      }
    };
  };
  return {
    walls,
    place(c, x, y, w, h) {
      const b = list[index++] ??= {
        x,
        y,
        w,
        h,
        vx: 0,
        vy: 0,
        hidden: y > 500 + h
      };
      c.translate(b.x - x, b.y - y);
      const p = touch.point(c);
      b.px = p.x;
      b.py = p.y;
    }
  };
}

// code/lilly.js
var rule9 = "Place shallow ellipses closer together as they recede toward the horizon.";
var physics9 = "Buoyancy on a swell";
var parameter9 = {
  label: "Pad width",
  min: 45,
  max: 140,
  initial: 100
};
var gesture9 = "Glide a lily pad into another and release it to drift.";
function draw9({ touch, context, rng, time = 0, detail = 100 }) {
  let z;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const scene = touch && bodies(touch, true);
  const width = 500, height = 500;
  {
    let drawLilly = function(context2, r12, r22, bh2) {
      context2.fillStyle = "#4AB54E";
      context2.beginPath();
      context2.ellipse(0, 0, r12, r22, 0, 0, Math.PI * 2);
      context2.fill();
      context2.fillStyle = "#30843E";
      context2.beginPath();
      context2.ellipse(0, 0, r12, r22, 0, Math.PI, 0, false);
      context2.lineTo(r12, 0 - bh2);
      context2.ellipse(0, 0 - bh2, r12, r22, 0, 0, Math.PI, true);
      context2.closePath();
      context2.fill();
      context2.fillStyle = "#EFB0A1";
      context2.beginPath();
      context2.ellipse(0, 0, r12, r22, 0, Math.PI, 0, true);
      context2.lineTo(r12, 0 - bh2);
      context2.ellipse(0, 0 - bh2, r12, r22, 0, 0, Math.PI, false);
      context2.closePath();
      context2.fill();
    };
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
      z = width / 3 - 3.5 * Math.log(Math.max(0.1, x)) * (width / 3 * 2 / rows) + 280;
      context.save();
      const center = width / 2 + random() * (rows - x) * 30;
      context.translate(center, z);
      if (time) {
        const phase = time * 2 - z * 0.032;
        const depth = 1 - x / rows;
        context.translate(
          11 * depth * Math.cos(phase),
          8 * depth * Math.sin(phase)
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

// code/loops.js
var loops_exports = {};
__export(loops_exports, {
  default: () => draw10,
  gesture: () => gesture10,
  parameter: () => parameter10,
  physics: () => physics10,
  rule: () => rule10
});
var rule10 = "Connect horizontal strokes with a pair of circular turns.";
var physics10 = "Pulse in a flexible pipe";
var parameter10 = {
  label: "Elbow radius",
  min: 8,
  max: 40,
  initial: 20
};
var gesture10 = "Tap to send a bright bead through the bends.";
function draw10({ touch, context, rng, time = 0, detail = 20 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r2 = simplex.noise2D(6, 0.9);
    return Math.abs(r2);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "rgba(198,225,229,.2)";
    context.fillRect(0, 0, width, width);
    context.lineWidth = 10;
    var clrz = [
      "#ff0000",
      "#ffa500",
      "#008000",
      "#0000ff",
      "#4b0082",
      "#ee82ee"
    ];
    context.save();
    var center = [width / 2, width / 2];
    context.translate(center[0], center[1]);
    var ar = [];
    var ll = [];
    const segments = [];
    let distance = 0;
    for (var x = 0; x < 15; x++) {
      var l = 20 + random() * 80;
      var r = detail;
      if (time)
        context.lineWidth = 8 + 6 * Math.pow((1 + Math.cos(time * 4 - x * 0.8)) / 2, 5);
      ll.push(l);
      context.strokeStyle = clrz[Math.floor(clrz.length * rng())];
      context.moveTo(0, 0);
      context.lineTo(l, 0);
      context.stroke();
      context.strokeStyle = clrz[Math.floor(clrz.length * random())];
      const up = random() > 0.5;
      if (p) {
        segments.push({
          start: distance,
          l,
          r,
          dir: up ? -1 : 1,
          matrix: context.getTransform(),
          point: touch.point(context, l / 2, 0)
        });
        distance += l + r * Math.PI / 2;
      }
      if (up) {
        context.beginPath();
        context.arc(l, 0 - r, r, Math.PI * 2, Math.PI / 2, false);
        context.stroke();
        var cx = l + r;
        var cy = 0 - r;
        center[0] = center[0] + cx;
        center[1] = center[1] + cy;
        context.translate(cx, cy);
        context.rotate(Math.PI * 2 - Math.PI / 2);
        ar.push(1);
      } else {
        context.beginPath();
        context.arc(l, r, r, -Math.PI / 2, 0, false);
        context.stroke();
        var cx = l + r;
        var cy = r;
        center[0] = center[0] - cx;
        center[1] = center[1] - cy;
        context.translate(l + r, r);
        context.rotate(Math.PI * 2 + Math.PI / 2);
        ar.push(0);
      }
    }
    if (p) {
      const near = (s) => Math.hypot(s.point.x - p.x, s.point.y - p.y);
      const first = segments.reduce((a, b) => near(a) < near(b) ? a : b);
      for (let j = 9; j >= 0; j--) {
        const position = (first.start + first.l / 2 + 420 * p.age - j * 6 + distance) % distance;
        const s = segments.findLast((s2) => s2.start <= position);
        const d = position - s.start, angle = Math.max(0, d - s.l) / s.r;
        context.setTransform(s.matrix);
        context.beginPath();
        context.arc(
          Math.min(s.l, d) + s.r * Math.sin(angle),
          s.dir * s.r * (1 - Math.cos(angle)),
          8 - j * 0.65,
          0,
          7
        );
        context.fillStyle = j ? "#ffe268" : "#131619";
        context.fill();
      }
    }
    context.restore();
    context.save();
    context.translate(center[0], center[1]);
    var clrz = [
      "#ff0000",
      "#ffa500",
      "#008000",
      "#0000ff",
      "#4b0082",
      "#ee82ee"
    ];
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/mountains.js
var mountains_exports = {};
__export(mountains_exports, {
  default: () => draw11,
  gesture: () => gesture11,
  parameter: () => parameter11,
  physics: () => physics11,
  rule: () => rule11
});

// src/vector.js
var vector_default = {
  subtract: (a, b) => a.map((x, i) => x - b[i]),
  add: (a, b) => a.map((x, i) => x + b[i]),
  multiply: (k, a) => a.map((x) => x * k),
  divide: (a, k) => a.map((x) => k ? x / k : 0),
  norm: (a) => Math.hypot(...a)
};

// code/mountains.js
var rule11 = "Cut the tips off a broken ridge using unit vectors.";
var physics11 = "Parallax through the foothills";
var parameter11 = {
  label: "Peak variation",
  min: 0,
  max: 80,
  initial: 30
};
var gesture11 = "Pull upward to raise a fault through the foothills.";
function draw11({ touch, context, rng, time = 0, detail = 30 }) {
  let z;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let drawMount = function(h2, l2, variance2, peakVar2) {
      context.beginPath();
      context.moveTo(0, 100);
      context.lineTo(0, 0);
      for (var x2 = 0; x2 < 50; x2++) {
        var v = -1 * h2 + variance2 * random() * h2;
        if (p) {
          const summit = touch.point(context, x2 * l2, v);
          v += p.strength * (p.dy - 38) * Math.exp(-(((summit.x - p.x) / 115) ** 2));
        }
        if (x2 % 2 == 0 && x2 != 0) {
          var p1 = [(x2 - 1) * l2, 0];
          var p2 = [x2 * l2, v];
          var p3 = [(x2 + 1) * l2, 0];
          var u = vector_default.divide(
            vector_default.subtract(p1, p2),
            vector_default.norm(vector_default.subtract(p1, p2))
          );
          var np = vector_default.add(
            p2,
            vector_default.multiply(10 + peakVar2 * Math.abs(random()), u)
          );
          var u2 = vector_default.divide(
            vector_default.subtract(p3, p2),
            vector_default.norm(vector_default.subtract(p3, p2))
          );
          var np2 = vector_default.add(
            p2,
            vector_default.multiply(10 + peakVar2 * Math.abs(random()), u2)
          );
          context.lineTo(np[0], np[1]);
          context.lineTo(p2[0], p2[1] + 10 + peakVar2 * Math.abs(random()));
          context.lineTo(np2[0], np2[1]);
        } else {
          context.lineTo(x2 * l2, x2 % 2 == 0 ? v : 0);
        }
      }
      context.closePath();
      context.fill();
      context.stroke();
    };
    context.fillStyle = "white";
    context.strokeStyle = "white";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "grey";
    var h = 150;
    var l = 150;
    var variance = 0.3;
    var peakVar = detail;
    var c = ["#97F9F9", "#A4DEF9", "#C1E0F7", "#CFBAE1", "#C59FC9"];
    c = ["#F2F6D0", "#D0E1D4", "#D9D2B6", "#E4BE9E", "#71697A"];
    for (var x = 9; x < 25; x++) {
      context.save();
      var offset = (x % 2 ? -1 * l : 0) + Math.abs(random()) * -1 * 100;
      context.translate(
        offset - (time ? 2.5 * (x - 8) * (1 - Math.cos(time * 0.6)) : 0),
        x * 25
      );
      z = (14 - x) / 20 * 100;
      z = z < 0 ? 0 : z;
      context.fillStyle = tinycolor(
        c[Math.floor(Math.abs(random()) * c.length)]
      ).lighten(z).toString();
      drawMount(
        h - (x - 9) * 0.04 * h,
        l - (x - 9) * 0.02 * l,
        variance,
        peakVar
      );
      context.restore();
    }
    "#63D471", "#63A46C", "#6A7152", "#233329";
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/neclace.js
var neclace_exports = {};
__export(neclace_exports, {
  default: () => draw12,
  gesture: () => gesture12,
  parameter: () => parameter12,
  physics: () => physics12,
  rule: () => rule12
});
var rule12 = "String circles of different radii along a path.";
var physics12 = "Pendulums of different lengths";
var parameter12 = { label: "Bead radius", min: 6, max: 50, initial: 30 };
var gesture12 = "Pull a strand of beads away from the arch.";
function draw12({ touch, context, rng, time = 0, detail = 30 }) {
  let y;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r2 = simplex.noise2D(6, 0.9);
    return Math.abs(r2);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "rgba(198,225,229,.3)";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width);
    var rr = [];
    var dd = [];
    var b = 20;
    var x = b;
    while (x < width) {
      var r = 2 + random() * detail;
      rr.push(r);
      dd.push(rr.reduce((partialSum, a2) => partialSum + a2, 0) * 2 + b - r);
      x += r;
    }
    for (var a = 0; a < dd.length; a++) {
      var lx = 0;
      var ly = 1 - dd[a];
      var z = ["rgba(248,193,111,", "rgba(247,106,86,"];
      var c = z[Math.floor(random() * z.length)];
      for (var theta = 0; theta <= Math.PI * 2 + 0.1; theta += 0.01) {
        x = dd[a] * Math.sin(theta);
        y = dd[a] * Math.cos(theta);
        var d = Math.sqrt(
          Math.pow(Math.max(lx, x) - Math.min(lx, x), 2) + Math.pow(Math.max(ly, y) - Math.min(ly, y), 2)
        );
        if (d > rr[a] * 2) {
          context.save();
          context.beginPath();
          context.fillStyle = c + (width - dd[a] + 30) / width + ")";
          if (time)
            context.rotate(0.14 * Math.sin(time * Math.sqrt(700 / dd[a])));
          if (p) {
            const at = touch.point(context, x, y);
            const f = Math.exp(
              -(((dd[a] - Math.hypot(p.x - 250, p.y - 500)) / 26) ** 2) - ((at.x - p.x) ** 2 + (at.y - p.y) ** 2) / 2e4
            ) * p.strength;
            context.translate(f * p.dx, f * (p.dy - 28));
          }
          context.arc(x, y, rr[a], 0, Math.PI * 2, false);
          context.fill();
          context.closePath();
          context.restore();
          lx = x;
          ly = y;
        }
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/office.js
var office_exports = {};
__export(office_exports, {
  default: () => draw13,
  gesture: () => gesture13,
  parameter: () => parameter13,
  physics: () => physics13,
  rule: () => rule13
});
var rule13 = "Arrange chairs by translating and rotating a single plan.";
var physics13 = "Spring-return swivels";
var parameter13 = {
  label: "Chair radius",
  min: 7,
  max: 15,
  initial: 10
};
var gesture13 = "Drag a chair along a row to push its neighbours.";
function draw13({ touch, context, rng, time = 0, detail = 10 }) {
  const scene = touch && bodies(touch, false);
  const random = rng;
  function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    if (typeof stroke === "undefined") {
      stroke = true;
    }
    if (typeof radius === "undefined") {
      radius = 5;
    }
    if (typeof radius === "number") {
      radius = { tl: radius, tr: radius, br: radius, bl: radius };
    } else {
      var defaultRadius = { tl: 0, tr: 0, br: 0, bl: 0 };
      for (var side in defaultRadius) {
        radius[side] = radius[side] || defaultRadius[side];
      }
    }
    ctx.beginPath();
    ctx.moveTo(x + radius.tl, y);
    ctx.lineTo(x + width - radius.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
    ctx.lineTo(x + width, y + height - radius.br);
    ctx.quadraticCurveTo(
      x + width,
      y + height,
      x + width - radius.br,
      y + height
    );
    ctx.lineTo(x + radius.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
    ctx.lineTo(x, y + radius.tl);
    ctx.quadraticCurveTo(x, y, x + radius.tl, y);
    ctx.closePath();
    if (fill) {
      ctx.fill();
    }
    if (stroke) {
      ctx.stroke();
    }
  }
  {
    let drawChair = function(context2, chairX, chairY, rotation) {
      var cols = ["#EE4266", "#3BCEAC", "#0EAD69"];
      var tFill = "#333";
      var bFill = "#888";
      if (random() < 0.1) {
        var c = cols[Math.floor(cols.length * random())];
        rotation = Math.PI / 8;
        tFill = tinycolor(c).darken(10).toString();
        bFill = tinycolor(c).lighten(10).toString();
      }
      context2.save();
      context2.translate(chairX, chairY);
      scene?.place(
        context2,
        chairX,
        chairY,
        chairRadius * 1.24,
        chairRadius * 1.24
      );
      context2.rotate(rotation);
      if (time) {
        const elapsed2 = (time + chairX / 150 + chairY / 200) % 4;
        context2.rotate(1.8 * Math.exp(-1.5 * elapsed2) * Math.sin(6 * elapsed2));
      }
      context2.fillStyle = bFill;
      context2.beginPath();
      context2.arc(0, 0, chairRadius, 0, 2 * Math.PI);
      context2.fill();
      context2.fillStyle = tFill;
      context2.beginPath();
      context2.ellipse(
        0,
        0 - chairRadius * 1.3,
        chairRadius / 3,
        chairRadius,
        Math.PI / 2,
        0,
        2 * Math.PI
      );
      context2.fill();
      context2.fillStyle = tFill;
      context2.beginPath();
      context2.ellipse(
        0 - chairRadius * 1,
        0,
        chairRadius / 4,
        chairRadius / 2,
        Math.PI,
        0,
        2 * Math.PI
      );
      context2.fill();
      context2.fillStyle = tFill;
      context2.beginPath();
      context2.ellipse(
        0 + chairRadius * 1,
        0,
        chairRadius / 4,
        chairRadius / 2,
        Math.PI,
        0,
        2 * Math.PI
      );
      context2.fill();
      context2.restore();
    }, drawTable = function(tableX, tableY, tableW, tableH) {
      scene?.walls.push([tableX, tableY, tableW, tableH]);
      context.fillStyle = "#999";
      roundRect(context, tableX, tableY, tableW, tableH, 4, "blue", false);
      var chairSpace = chairRadius * 4;
      for (var x = 0; x < Math.floor(tableW / chairSpace); x++) {
        drawChair(
          context,
          tableX + x * chairSpace + chairSpace / 2,
          tableY - chairSpace / 2.5,
          0
        );
      }
      for (var x = 0; x < Math.floor(tableW / chairSpace); x++) {
        drawChair(
          context,
          tableX + x * chairSpace + chairSpace / 2,
          tableY + tableH + chairSpace / 2.5,
          Math.PI
        );
      }
      for (var x = 0; x < Math.floor(tableH / chairSpace); x++) {
        drawChair(
          context,
          tableX - chairSpace / 2.5,
          tableY + x * chairSpace + chairSpace / 2,
          Math.PI / 2 * 3
        );
      }
      for (var x = 0; x < Math.floor(tableH / chairSpace); x++) {
        drawChair(
          context,
          tableX + tableW + chairSpace / 2.5,
          tableY + x * chairSpace + chairSpace / 2,
          Math.PI / 2
        );
      }
    };
    var chairRadius = detail;
    drawTable(50, 50, 80, 400);
    drawTable(240, 50, 200, 80);
    drawTable(240, 210, 200, 80);
    drawTable(240, 370, 200, 80);
  }
}

// code/palm.js
var palm_exports = {};
__export(palm_exports, {
  default: () => draw14,
  gesture: () => gesture14,
  parameter: () => parameter14,
  physics: () => physics14,
  rule: () => rule14
});
var rule14 = "Rotate fine strokes along the length of a frond.";
var physics14 = "Frond bending";
var parameter14 = { label: "Fronds", min: 3, max: 32, initial: 15 };
var gesture14 = "Comb the fronds sideways and watch them spring back.";
function draw14({ touch, context, rng, time = 0, detail = 15 }) {
  let x;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let drawLeaf = function() {
      context.beginPath();
      context.moveTo(0, 0);
      let bend = time ? 32 * Math.cos(ang) * (Math.sin(time * 2 + ang * 0.2) + 0.3 * Math.sin(time * 4)) : 0;
      if (p) {
        const along = -(p.x - 250) * Math.sin(ang) + (p.y - 250) * Math.cos(ang);
        const across = (p.x - 250) * Math.cos(ang) + (p.y - 250) * Math.sin(ang);
        if (along > 0)
          bend += p.strength * Math.exp(-(across * across) / 3e3) * (p.dx * Math.cos(ang) + p.dy * Math.sin(ang) + 38);
      }
      context.quadraticCurveTo(0, 110, bend, 220);
      context.stroke();
      for (x = 0; x < 22; x++) {
        context.save();
        context.translate(bend * (x / 22) ** 2, x * 10);
        context.rotate(-Math.atan(bend * x / 2420));
        var len = 100 - x * 4 - random() * 8;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(Math.sin(leafAngle) * len, Math.cos(leafAngle) * len);
        context.stroke();
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(
          -1 * Math.sin(leafAngle) * len,
          Math.cos(leafAngle) * len
        );
        context.stroke();
        context.restore();
      }
    };
    var leafAngle = Math.PI / 8;
    context.fillStyle = "white";
    context.beginPath();
    context.rect(0, 0, width, height);
    context.fill();
    context.save();
    context.translate(width / 2, width / 2);
    for (var i = 0; i < detail; i++) {
      context.save();
      var ang = Math.PI * 2 * rng();
      if (ang > 90 * Math.PI / 180 && ang < 270 * Math.PI / 180)
        context.strokeStyle = "#7cb06d";
      else context.strokeStyle = "#eed88b";
      context.rotate(ang);
      drawLeaf();
      context.restore();
    }
    context.rotate(ang);
    drawLeaf();
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/patern-1.js
var patern_1_exports = {};
__export(patern_1_exports, {
  default: () => draw15,
  gesture: () => gesture15,
  parameter: () => parameter15,
  physics: () => physics15,
  rule: () => rule15
});
var rule15 = "Reverse the direction of evenly spaced diagonal strokes at the centre line.";
var physics15 = "Shear across a fold";
var parameter15 = {
  label: "Line spacing",
  min: 8,
  max: 42,
  initial: 20
};
var gesture15 = "Drag the crease to fold the striped sheet.";
function draw15({ touch, context, rng, time = 0, detail = 20 }) {
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var border = 20;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);
    const crease = p ? p.strength * Math.max(-185, Math.min(185, p.x + p.dx - 230)) : 0;
    for (var x = 0; x < width; x++) {
      if (x % detail == 0) {
        context.moveTo(0, x);
        context.lineTo(width, width + x);
        context.stroke();
      }
    }
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(x, 0);
        context.lineTo(
          width / 2 + crease + (time ? 22 * Math.sin((width / 2 - x) * 0.025 - time * 3) : 0),
          width / 2 - x
        );
        context.stroke();
      }
    }
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(
          width / 2 + crease + (time ? 22 * Math.sin(x * 0.025 - time * 3) : 0),
          x - 10
        );
        context.lineTo(width, x - width / 2);
        context.stroke();
      }
    }
    context.fillStyle = "grey";
    for (var x = 0; x < width / 2; x++) {
      if (x % detail == 0) {
        context.moveTo(width / 2 + crease + x, width / 2);
        context.lineTo(width / 2 + width + x, width / 2 - width);
        context.lineTo(width / 2 + width + x, width / 2 + width);
        context.lineTo(width / 2 + crease + x, width / 2);
        context.stroke();
      }
    }
    context.strokeStyle = "#000";
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/patern-2.js
var patern_2_exports = {};
__export(patern_2_exports, {
  default: () => draw16,
  gesture: () => gesture16,
  parameter: () => parameter16,
  physics: () => physics16,
  rule: () => rule16
});
var rule16 = "Vary the weight and colour of six-sided outlines around a common centre.";
var physics16 = "Resonant shells";
var parameter16 = { label: "Shell count", min: 5, max: 50, initial: 32 };
var gesture16 = "Twist the shells and release the torsion.";
function draw16({ touch, context, rng, time = 0, detail = 32 }) {
  let wD, hD;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let dT = function(context2, w2, h2) {
      context2.beginPath();
      context2.moveTo(0, 0 - h2 / 2);
      context2.lineTo(w2 / 2, 0 - h2 / 2 + w2 / 2);
      context2.lineTo(w2 / 2, 0 + h2 / 2 - w2 / 2);
      context2.lineTo(0, 0 + h2 / 2);
      context2.lineTo(0 - w2 / 2, 0 + h2 / 2 - w2 / 2);
      context2.lineTo(0 - w2 / 2, 0 - h2 / 2 + w2 / 2);
      context2.closePath();
      if (random() > 1) {
        context2.fillStyle = "rgba(32, 45, 21,.2)";
        context2.fill();
      } else {
        context2.lineWidth = 10 * Math.abs(random());
        if (context2.lineWidth <= 1) context2.lineWidth = 1;
        context2.stroke();
      }
    };
    var border = 20;
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width / 2);
    var w = 20;
    var h = 80;
    var c = ["rgb(188,11,45)", "rgb(0,38,99)"];
    w = 40 + random() * 30;
    h = 60 + random() * 30;
    for (var x = 0; x < detail; x++) {
      wD = 1 + 0.8 * x + random() * 0.9;
      hD = 1 + 0.3 * x + random() * 0.9;
      context.strokeStyle = tinycolor(
        c[Math.floor(c.length * Math.abs(random()))]
      ).lighten(x / 35 * 100).toString();
      const compression = time ? 1 + 0.18 * Math.sin(3 * time - x * 0.47) : 1;
      if (p) {
        context.save();
        context.rotate(
          (0.38 + (p.dx - p.dy) * 0.012) * Math.exp(-x / 12) * p.strength
        );
      }
      dT(context, w * wD * compression, h * hD / compression);
      if (p) context.restore();
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/plots-2.js
var plots_2_exports = {};
__export(plots_2_exports, {
  default: () => draw17,
  gesture: () => gesture17,
  parameter: () => parameter17,
  physics: () => physics17,
  rule: () => rule17
});
var rule17 = "Fill nearly square plots with circles, switching colour at a radial threshold.";
var physics17 = "Ripples from the centre";
var parameter17 = {
  label: "Smallest lot",
  min: 6,
  max: 28,
  initial: 10
};
var gesture17 = "Press a quadrant to slide its rows and columns apart.";
function draw17({ touch, context, rng, time = 0, detail = 10 }) {
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  var minD = detail;
  function recDraw(context2, sX, sY, tW, tH) {
    if (tW < minD || tH < minD) return;
    var w = Math.max(minD, tW * random());
    var h = Math.max(minD, tH * random());
    if (Math.abs(w - h) / w < 1e-3 && Math.abs(w - h) / h < 1e-3) {
      var d = Math.sqrt(Math.pow(sX + w / 2, 2) + Math.pow(sY + h / 2, 2));
      if (d < 210) {
        context2.fillStyle = "#E84855";
      } else {
        context2.fillStyle = "#95A472";
      }
      context2.beginPath();
      context2.arc(
        sX + w / 2,
        sY + h / 2,
        h / 2 * (time ? 0.66 + 0.32 * Math.cos(d * 0.1 - time * 4) : 0.9),
        0,
        Math.PI * 2
      );
      context2.fill();
    } else {
      if (w > h) {
        context2.fillStyle = "#A09BE7";
      } else {
        context2.fillStyle = "#5F00BA";
      }
      if (p) {
        const at = touch.point(context2, sX + w / 2, sY + h / 2);
        const f = p.strength * Math.exp(-((at.x - p.x) ** 2 + (at.y - p.y) ** 2) / 18e3);
        context2.save();
        context2.translate(
          w > h ? f * (p.dx + 18) : 0,
          w > h ? 0 : f * (p.dy - 18)
        );
      }
      context2.fillRect(sX + 2, sY + 2, w - 4, h - 4);
      if (p) context2.restore();
    }
    if (rng() > 0.5) {
      recDraw(context2, sX + w, sY + 0, tW - w, tH);
      recDraw(context2, sX + 0, sY + h, w, tH - h);
    } else {
      recDraw(context2, sX + w, sY + 0, tW - w, h);
      recDraw(context2, sX + 0, sY + h, tW, tH - h);
    }
    return;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.fillStyle = "#FFF2F1";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width / 2, width / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate(Math.PI / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate(Math.PI);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.save();
    context.translate(width / 2, width / 2);
    context.rotate(Math.PI * 3 / 2);
    recDraw(context, 0, 0, width / 2 - 20, width / 2 - 20);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/plots.js
var plots_exports = {};
__export(plots_exports, {
  default: () => draw18,
  gesture: () => gesture18,
  parameter: () => parameter18,
  physics: () => physics18,
  rule: () => rule18
});
var rule18 = "Recursively split the available land into smaller plots.";
var physics18 = "Heat expansion";
var parameter18 = { label: "Smallest lot", min: 4, max: 21, initial: 4 };
var gesture18 = "Drag a block from its plot and release it to snap back.";
function draw18({ touch, context, rng, time = 0, detail = 4 }) {
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  var minD = detail;
  function recDraw(context2, sX2, sY2, tW2, tH2) {
    if (tW2 < minD || tH2 < minD) return;
    var w = Math.max(minD, tW2 * random());
    var h = Math.max(minD, tH2 * random());
    const raised = p && p.x >= sX2 && p.x < sX2 + w && p.y >= sY2 && p.y < sY2 + h;
    if (raised) {
      context2.save();
      context2.translate((p.dx - 5) * p.strength, (p.dy - 8) * p.strength);
      context2.shadowColor = "#1118";
      context2.shadowBlur = 9;
      context2.shadowOffsetY = 6;
    }
    if (Math.abs(w - h) / w < 1e-3 && Math.abs(w - h) / h < 1e-3) {
      var clrs = ["#BDBF09", "#D96C06"];
      context2.fillStyle = clrs[Math.floor(clrs.length * random())];
      context2.beginPath();
      context2.arc(sX2 + w / 2, sY2 + h / 2, h / 2 * 0.9, 0, Math.PI * 2);
      context2.fill();
    } else {
      var clrs = ["#2292A4", "#0F0A0A"];
      context2.fillStyle = clrs[Math.floor(clrs.length * random())];
      const inset = time ? Math.min(
        w / 2,
        h / 2,
        2 + 1.9 * Math.sin(time * 2 - sX2 * 0.018 - sY2 * 0.015)
      ) : 2;
      context2.fillRect(sX2 + inset, sY2 + inset, w - 2 * inset, h - 2 * inset);
    }
    if (raised) context2.restore();
    if (rng() > 0.5) {
      recDraw(context2, sX2 + w, sY2 + 0, tW2 - w, tH2);
      recDraw(context2, sX2 + 0, sY2 + h, w, tH2 - h);
    } else {
      recDraw(context2, sX2 + w, sY2 + 0, tW2 - w, h);
      recDraw(context2, sX2 + 0, sY2 + h, tW2, tH2 - h);
    }
    return;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.fillStyle = "#F5EFED";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.fillRect(0, 0, width, width);
    context.save();
    var sX = 20;
    var sY = 20;
    var tW = width - 40;
    var tH = width - 40;
    recDraw(context, sX, sY, tW, tH);
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/ridge.js
var ridge_exports = {};
__export(ridge_exports, {
  default: () => draw19,
  gesture: () => gesture19,
  parameter: () => parameter19,
  physics: () => physics19,
  rule: () => rule19
});
var rule19 = "Trace a jagged contour across a rotated plane.";
var physics19 = "Windblown snow";
var parameter19 = {
  label: "Ridge spacing",
  min: 3,
  max: 14,
  initial: 8
};
var gesture19 = "Drag sideways to orbit the ridge, or vertically to tilt it.";
function draw19({ touch, context, rng, time = 0, detail = 8 }) {
  let dy, nx, ny;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const width = 500, height = 500;
  {
    context.save();
    context.fillStyle = "#84b9e4";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#000";
    var border = 20;
    var x = width / 2;
    var y = border * 2;
    context.save();
    const camera = touch && (touch.data.camera ??= { yaw: 0, pitch: 0 });
    if (touch)
      touch.pick = (a, b) => {
        const { yaw, pitch } = camera;
        return {
          move: (u, v) => {
            camera.yaw = yaw + (u - a) * Math.PI / 235;
            camera.pitch = Math.max(
              -0.32,
              Math.min(0.32, pitch + (v - b) * 6e-3)
            );
          }
        };
      };
    const orbit = camera && (camera.yaw || camera.pitch);
    const ridge = [[x, y]];
    while (y < width) {
      dy = border + random() * border * detail;
      nx = x - dy + dy * 2 * random();
      ny = y + dy;
      if (orbit) {
        ridge.push([nx, ny]);
        x = nx;
        y = ny;
        continue;
      }
      context.fillStyle = "#eee";
      context.beginPath();
      context.moveTo(x - 500, y + 500);
      context.lineTo(nx - 500, ny + 500);
      context.lineTo(nx, ny);
      context.lineTo(x, y);
      context.lineTo(x - 500, y + 500);
      context.closePath();
      context.fill();
      context.stroke();
      context.fillStyle = "#fff";
      context.beginPath();
      context.moveTo(x + 500, y + 500);
      context.lineTo(nx + 500, ny + 500);
      context.lineTo(nx, ny);
      context.lineTo(x, y);
      context.lineTo(x + 500, y + 500);
      context.closePath();
      context.fill();
      context.stroke();
      x = nx;
      y = ny;
    }
    if (orbit) drawMassif(context, ridge, camera);
    context.restore();
    if (time) {
      context.fillStyle = "#fff";
      for (let i = 0; i < 190; i++) {
        const speed = 27 + i % 7 * 7;
        const py = (i * 89 + speed * time) % 500, px = (i * 131 + speed * time * 0.7 + 12 * Math.sin(time + i)) % 500;
        context.fillRect(px, py, 1 + i % 3, 1 + i % 3);
      }
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}
function drawMassif(c, crest, { yaw, pitch }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  function project(x, y, z) {
    const depth = z * cy - (x - 250) * sy;
    return [
      250 + (x - 250) * cy + z * sy,
      250 + (y - 250) * cp - depth * sp,
      depth * cp + (y - 250) * sp
    ];
  }
  const faces = [];
  crest.push([crest.at(-1)[0], 1200]);
  for (const side of [-1, 1]) {
    let prev;
    for (const [x, y] of crest) {
      const z = side * (y - 40) * 0.84;
      const peak = side === 1 ? x : 250 - (x - 250) * 0.55;
      const row = [
        project(peak - 1200 + y, 1200, z),
        project(peak, y, z),
        project(peak + 1200 - y, 1200, z)
      ];
      if (prev)
        for (let k = 0; k < 2; k++) {
          const vertices = [prev[k], row[k], row[k + 1], prev[k + 1]];
          const [a, b, d] = vertices;
          const area = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
          if (area * side >= 0) continue;
          const light = Math.round(
            236 + 16 * ((k ? 1 : -1) * cy + side * sy * 0.45) + 4 * Math.sin(y)
          );
          faces.push({
            vertices,
            light,
            depth: vertices.reduce((s, p) => s + p[2], 0)
          });
        }
      prev = row;
    }
  }
  for (const { vertices, light } of faces.sort((a, b) => a.depth - b.depth)) {
    c.beginPath();
    for (const [x, y] of vertices) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = "rgb(" + [light, light, light] + ")";
    c.fill();
    c.stroke();
  }
}

// code/scales.js
var scales_exports = {};
__export(scales_exports, {
  default: () => draw20,
  gesture: () => gesture20,
  parameter: () => parameter20,
  physics: () => physics20,
  rule: () => rule20
});
var rule20 = "Overlap rows of circular scales.";
var physics20 = "Undulating rows";
var parameter20 = {
  label: "Scale radius",
  min: 10,
  max: 46,
  initial: 20
};
var gesture20 = "Brush against the scales to lift their edges.";
function draw20({ touch, context, rng, time = 0, detail = 20 }) {
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r2 = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r2);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.save();
    context.strokeStyle = "#fff";
    context.fillStyle = "#000";
    context.lineWidth = 4;
    var clr = ["#5c7d72", "#a6d2c5", "#74ab9e", "#37776d"];
    var r = detail;
    var border = 20;
    var a = 0;
    for (var z = width - border; z > 0; z -= r) {
      context.save();
      if (a % 2 == 0) {
        context.translate(0, z);
      } else {
        context.translate(1 - r, z);
      }
      for (var x = 0; x < width / r; x++) {
        context.beginPath();
        context.fillStyle = tinycolor(clr[Math.floor(random() * clr.length)]).lighten(5).toString();
        const lift = time ? r * 0.36 * Math.sin(3 * time - x * 0.85 - a * 0.5) : 0;
        if (p) {
          const dx = x * r * 2 + (a % 2 ? 1 - r : 0) - p.x - p.dx, dy = z - p.y - p.dy;
          const f = p.strength * Math.exp(-(dx * dx + dy * dy) / 4800);
          context.ellipse(
            x * r * 2,
            lift - r * f * 0.65,
            r,
            r * (1 - 0.92 * f),
            0,
            0,
            7
          );
        } else context.arc(x * r * 2, lift, r, 0, Math.PI * 2);
        context.stroke();
        context.fill();
      }
      context.restore();
      a++;
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/second.js
var second_exports = {};
__export(second_exports, {
  default: () => draw21,
  gesture: () => gesture21,
  parameter: () => parameter21,
  physics: () => physics21,
  rule: () => rule21
});
var rule21 = "Interrupt a field of angled strokes with drifting light.";
var physics21 = "Cloud drift and reed drag";
var parameter21 = {
  label: "Reed length",
  min: 25,
  max: 90,
  initial: 50
};
var gesture21 = "Sweep the reeds aside to reveal the sea.";
function draw21({ touch, context, rng, time = 0, detail = 50 }) {
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var tikiCol = [
      "rgb(172,180,188)",
      "rgb(133,134,130)",
      "rgb(112,107,107)",
      "rgb(129,126,123)",
      "rgb(155,145,125)"
    ];
    context.fillStyle = tikiCol[0];
    context.fillRect(0, 0, height, height);
    var tikiWidth = 5;
    var tikiLength = detail;
    var grd = context.createLinearGradient(0, height, 0, 0);
    grd.addColorStop(1, "rgb(56,128,172)");
    grd.addColorStop(0, "rgb(34,130,130)");
    context.fillStyle = grd;
    context.fillRect(height / 2, height / 2, height / 2, height / 2);
    var grd1 = context.createLinearGradient(
      height / 2,
      0,
      height / 2,
      height / 2
    );
    grd1.addColorStop(1, "rgb(115,210,246)");
    grd1.addColorStop(0, "rgb(49,150,239)");
    context.fillStyle = grd1;
    context.fillRect(height / 2, 0, height / 2, height / 2);
    for (var z = 0; z < height * 2; z += tikiLength / 3) {
      var ty = height - z;
      for (var x = -1; x < height / 2 / tikiWidth + 1; x++) {
        context.save();
        context.translate(x * tikiWidth, ty);
        var a = 13 - rng() * 26;
        var l = 5 - rng() * 10;
        var c = tikiCol[Math.floor(rng() * tikiCol.length)];
        if (p) {
          const dx = x * tikiWidth - p.x - p.dx, dy = ty - p.y - p.dy;
          context.translate(
            -145 * p.strength * Math.exp(-(dy * dy) / 19e3) * Math.min(1, Math.max(0, (x * tikiWidth - 70) / 160)) * Math.exp(-(dx * dx) / 105e3),
            0
          );
        }
        context.rotate(
          a * Math.PI / 180 + (time ? 0.2 * Math.sin(time * 2 - x * 0.07 + ty * 0.01) : 0)
        );
        context.fillStyle = c;
        context.fillRect(tikiWidth / 2, 0, tikiWidth, tikiLength + l);
        context.restore();
      }
    }
    for (let index = 0; index < height / 4; index += 10) {
      context.fillStyle = "rgb(255,255,255," + rng() + ")";
      context.beginPath();
      var r = 10 - rng() * 20;
      var h = 10 - rng() * 20;
      context.arc(
        height / 3 * 2 + index + (time ? 36 * Math.sin(time * 0.44) : 0),
        height / 4 + h,
        20 + r,
        0,
        2 * Math.PI
      );
      context.fill();
    }
  }
}

// code/skyline.js
var skyline_exports = {};
__export(skyline_exports, {
  default: () => draw22,
  gesture: () => gesture22,
  parameter: () => parameter22,
  physics: () => physics22,
  rule: () => rule22
});
var rule22 = "Vary the height and roofline of neighbouring buildings.";
var parameter22 = {
  label: "Building width",
  min: 15,
  max: 60,
  initial: 30
};
var physics22 = "Solar arc";
var gesture22 = "Tap the sky to launch a firework above the roofs.";
function draw22({ touch, context, rng, time = 0, detail = 30 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return r;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let getRand = function(old, f) {
      var r = f();
      while (Math.abs(old - r) < 10) {
        r = f();
      }
      return r;
    };
    context.fillStyle = "black";
    context.fillRect(0, 0, width, width);
    var grd = context.createLinearGradient(0, 500, 0, 0);
    if (time) {
      const altitude = Math.sin(time * 0.47);
      grd.addColorStop(0, altitude > 0 ? "#eb381a" : "#342658");
      grd.addColorStop(
        0.62,
        "hsl(" + (210 + altitude * 32) + " 70% " + (68 + altitude * 24) + "%)"
      );
    } else grd.addColorStop(0, "red");
    grd.addColorStop(1, "white");
    context.fillStyle = grd;
    context.strokeStyle = "black";
    var cx = 0;
    var base = width * 2 / 3;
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
      offset = getRand(offset, function() {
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
        Math.PI * 2
      );
      context.fill();
      context.restore();
    }
    if (p) {
      context.save();
      const t2 = p.held ? p.age % 1.7 : p.age, x = p.x + p.dx, y = Math.min(235, p.y + p.dy);
      context.lineWidth = 2;
      if (t2 < 0.32) {
        context.fillStyle = "#fff";
        context.fillRect(x, 340 + (y - 340) * t2 / 0.32, 3, 19);
      } else {
        const s = t2 - 0.32;
        context.globalAlpha = Math.max(0, 1 - s * 0.8);
        for (let j = 0; j < 60; j++) {
          const speed = 65 + j * 53 % 127, angle = j * 2.4;
          context.strokeStyle = ["#fff", "#dc3523", "#ffdb52", "#6938a4"][j % 4];
          context.beginPath();
          for (const a2 of [s * 0.86, s])
            context.lineTo(
              x + speed * Math.cos(angle) * a2,
              y + speed * Math.sin(angle) * a2 + 110 * a2 * a2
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

// code/splits.js
var splits_exports = {};
__export(splits_exports, {
  default: () => draw23,
  gesture: () => gesture23,
  parameter: () => parameter23,
  physics: () => physics23,
  rule: () => rule23
});
var rule23 = "Partition the canvas into smaller coloured regions.";
var parameter23 = {
  label: "Minimum partition",
  min: 25,
  max: 120,
  initial: 60
};
var physics23 = "Hydraulic pressure";
var gesture23 = "Pull a piston along its track and release the spring.";
function draw23({ touch, context, rng, time = 0, detail = 60 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let split = function(x) {
      var r = x - MIN_DIMENTION * 2;
      var s = r * 0.1;
      var l1 = r < 0 ? x / 2 : MIN_DIMENTION + s;
      var l2 = r < 0 ? x / 2 : MIN_DIMENTION + (r - s);
      return [l1, l2];
    }, divide = function(context2, w, h, cols) {
      context2.fillStyle = cols[Math.floor(random() * cols.length)];
      if (Math.floor(Math.min(w, h) - MIN_DIMENTION) / MIN_DIMENTION < 0.1) {
        context2.save();
        if (p) {
          const at = touch.point(context2);
          if (p.x >= at.x && p.x < at.x + w && p.y >= at.y && p.y < at.y + h) {
            const travel = Math.min(0.88, 0.16 + Math.abs(w > h ? p.dx / w : p.dy / h)) * p.strength;
            context2.translate(w > h ? w * travel : 0, w > h ? 0 : h * travel);
            context2.scale(w > h ? 1 - travel : 1, w > h ? 1 : 1 - travel);
          }
        }
        if (time) {
          const stroke = 0.22 * (1 - Math.cos(2.4 * time - piston++ * 0.62));
          if (w > h) context2.translate(w * stroke, 0);
          else context2.translate(0, h * stroke);
          context2.scale(w > h ? 1 - stroke : 1, w > h ? 1 : 1 - stroke);
        }
        context2.fillRect(5, 5, w - 10, h - 10);
        context2.fillStyle = "#042A2B";
        context2.beginPath();
        context2.moveTo(w - 4, h - 4);
        context2.lineTo(w - 19, h - 4);
        context2.lineTo(w - 4, h - 19);
        context2.fill();
        context2.restore();
      } else {
        if (random() < 0.5) {
          var sp = split(w);
          divide(context2, sp[0], h, cols);
          context2.save();
          context2.translate(sp[0], 0);
          divide(context2, sp[1], h, cols);
          context2.restore();
        } else {
          var sp = split(h);
          divide(context2, w, sp[0], cols);
          context2.save();
          context2.translate(0, sp[0]);
          divide(context2, w, sp[1], cols);
          context2.restore();
        }
      }
    };
    var MIN_DIMENTION = detail;
    let piston = 0;
    context.fillStyle = "#042A2B";
    context.fillRect(0, 0, width, height);
    context.translate(10, 10);
    divide(context, width - 20, height - 20, [
      "#EF7B45",
      "#5EB1BF",
      "#CDEDF6",
      "#D84727"
    ]);
  }
}

// code/square-web-2.js
var square_web_2_exports = {};
__export(square_web_2_exports, {
  default: () => draw24,
  gesture: () => gesture24,
  parameter: () => parameter24,
  physics: () => physics24,
  rule: () => rule24
});
var rule24 = "Pick a fresh junction inside every tile while keeping edge connections aligned.";
var physics24 = "Vibrating junctions";
var parameter24 = { label: "Node radius", min: 1, max: 9, initial: 5 };
var gesture24 = "Tap the mesh to send a shock through its coloured knots.";
function draw24({ touch, context, rng, time = 0, detail = 5 }) {
  let circleRad, squareSize, color, d;
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741"
    ];
    var numSquares = 20;
    var border = 20;
    context.lineWidth = 2;
    circleRad = detail;
    squareSize = 5;
    var squareWidth = (width - border * 2) / numSquares;
    var hInt = random() * squareWidth;
    var vInt = random() * squareWidth;
    var squarz = [];
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        var xP = random() * squareWidth;
        var yP = random() * squareWidth;
        var offX = x * squareWidth + 20;
        var offY = y * squareWidth + 20;
        context.save();
        context.translate(offY, offX);
        if (time) {
          const mode = Math.sin(Math.PI * x / numSquares) * Math.sin(Math.PI * y / numSquares);
          xP += 7 * mode * Math.sin(5 * time);
          yP += 7 * mode * Math.cos(4 * time);
        }
        if (p) {
          const dx = offY + xP - p.x - p.dx, dy = offX + yP - p.y - p.dy;
          const r = Math.hypot(dx, dy);
          const f = 22 * Math.cos(r * 0.04 - p.age * 12) * Math.exp(-(((r - 270 * (p.age % 2)) / 74) ** 2)) / (r + 2);
          xP += dx * f;
          yP += dy * f;
        }
        color = clr[Math.floor(clr.length * random())];
        context.fillStyle = color;
        context.strokeStyle = tinycolor(color).lighten(10).toString();
        context.beginPath();
        context.moveTo(vInt, 0);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(vInt, squareWidth);
        context.stroke();
        context.beginPath();
        context.moveTo(0, hInt);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(squareWidth, hInt);
        context.stroke();
        context.beginPath();
        context.arc(xP, yP, circleRad, 0, Math.PI * 2);
        context.fill();
        squarz.push([offX + vInt, offY + 0]);
        squarz.push([offX + squareWidth, offY + hInt]);
        context.restore();
      }
    }
    for (var x = 0; x < squarz.length; x++) {
      d = Math.sqrt(
        Math.pow(width / 2 - squarz[x][0] - squareSize / 2, 2) + Math.pow(width / 2 - squarz[x][1] - squareSize / 2, 2)
      );
      context.fillStyle = tinycolor("#000").lighten(250 * d / width / 2).toString();
      context.fillRect(
        squarz[x][0] - squareSize / 2,
        squarz[x][1] - squareSize / 2,
        squareSize,
        squareSize
      );
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/square-web.js
var square_web_exports = {};
__export(square_web_exports, {
  default: () => draw25,
  gesture: () => gesture25,
  parameter: () => parameter25,
  physics: () => physics25,
  rule: () => rule25
});
var rule25 = "Repeat one off-centre junction across a five-by-five grid.";
var physics25 = "Elastic lattice";
var parameter25 = {
  label: "Cells per side",
  min: 3,
  max: 16,
  initial: 5
};
var gesture25 = "Tug a knot to stretch its four connecting threads.";
function draw25({ touch, context, rng, time = 0, detail = 5 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var numSquares = detail;
    var border = 20;
    context.lineWidth = 4;
    var squareWidth = (width - border * 2) / numSquares;
    var hInt = random() * squareWidth;
    var vInt = random() * squareWidth;
    var xP = random() * squareWidth;
    var yP = random() * squareWidth;
    for (var x = 0; x < numSquares; x++) {
      for (var y = 0; y < numSquares; y++) {
        context.save();
        context.translate(y * squareWidth + 20, x * squareWidth + 20);
        const baseX = xP, baseY = yP;
        if (time) {
          xP = squareWidth * (0.5 + 0.36 * Math.sin(time * 2 + x * 0.8));
          yP = squareWidth * (0.5 + 0.36 * Math.cos(time * 1.6 + y * 0.8));
        }
        if (p && Math.floor((p.x - 20) / squareWidth) === y && Math.floor((p.y - 20) / squareWidth) === x) {
          xP += (p.x + p.dx - 20 - y * squareWidth - xP) * p.strength;
          yP += (p.y + p.dy - 20 - x * squareWidth - yP) * p.strength;
        }
        context.beginPath();
        context.moveTo(vInt, 0);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(vInt, squareWidth);
        context.stroke();
        context.beginPath();
        context.moveTo(0, hInt);
        context.lineTo(xP, yP);
        context.stroke();
        context.beginPath();
        context.moveTo(xP, yP);
        context.lineTo(squareWidth, hInt);
        context.stroke();
        xP = baseX;
        yP = baseY;
        context.restore();
      }
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/squares.js
var squares_exports = {};
__export(squares_exports, {
  default: () => draw26,
  gesture: () => gesture26,
  parameter: () => parameter26,
  physics: () => physics26,
  rule: () => rule26
});
var rule26 = "Halve the width of each successive ring of eyes.";
var parameter26 = { label: "Eye size", min: 90, max: 230, initial: 180 };
var physics26 = "Magnetic attraction";
var gesture26 = "Lead the eyes with your fingertip.";
function draw26({ touch, context, rng, time = 0, detail = 180 }) {
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r = simplex.noise2D(6, 0.9);
    return Math.abs(r);
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let drawEye = function(x2, y, h, w) {
      var margin = h / 8;
      context.save();
      context.translate(x2 + margin, y + margin);
      context.fillStyle = "#fff";
      context.beginPath();
      context.rect(0, 0, h - margin * 2, w - margin * 2);
      context.fill();
      context.stroke();
      context.save();
      var r = margin + margin * 0.7;
      var c = margin + margin * 0.7;
      if (time) {
        const point = context.getTransform();
        const unit = Math.hypot(point.a, point.b);
        const dx = (context.canvas.width / 2 - point.e) / unit + 118 * Math.cos(time * 1.4), dy = (context.canvas.height / 2 - point.f) / unit + 145 * Math.sin(time);
        const length = Math.hypot(dx, dy) + 12;
        r += margin * 1.3 * dx / length;
        c += margin * 1.3 * dy / length;
      }
      if (p) {
        const center = touch.point(context, margin * 3, margin * 3);
        const dx = p.x + p.dx - center.x, dy = p.y + p.dy - center.y;
        const scale = margin * 1.55 / (Math.hypot(dx, dy) + 6);
        r += (margin * 1.7 + dx * scale - r) * p.strength;
        c += (margin * 1.7 + dy * scale - c) * p.strength;
      }
      context.translate(r, c);
      context.fillStyle = clr[Math.floor(clr.length * random())];
      context.beginPath();
      context.rect(0, 0, h - margin * 5.5, w - margin * 5.5);
      context.fill();
      context.stroke();
      context.fillStyle = "#000";
      context.beginPath();
      context.rect(margin - margin / 4, margin - margin / 4, margin, margin);
      context.fill();
      context.restore();
      context.restore();
    };
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741"
    ];
    var initSize = detail;
    context.fillStyle = "#E0AC69";
    context.strokeStyle = "#000";
    context.lineWidth = 2;
    context.beginPath();
    context.rect(0, 0, width, height);
    context.fill();
    context.save();
    context.translate(width / 2, width / 2);
    drawEye(1 - initSize / 2, 1 - initSize / 2, initSize, initSize);
    initSize = initSize / 2;
    context.save();
    context.translate(1 - initSize * 2, 1 - initSize * 2);
    for (var x = 0; x < 4; x++) {
      drawEye(0, x * initSize, initSize, initSize);
      drawEye(x * initSize, 0, initSize, initSize);
      drawEye(3 * initSize, x * initSize, initSize, initSize);
      drawEye(x * initSize, 3 * initSize, initSize, initSize);
    }
    context.restore();
    initSize = initSize / 2;
    context.save();
    context.translate(1 - initSize * 5, 1 - initSize * 5);
    for (var x = 0; x < 10; x++) {
      drawEye(0, x * initSize, initSize, initSize);
      drawEye(x * initSize, 0, initSize, initSize);
      drawEye(9 * initSize, x * initSize, initSize, initSize);
      drawEye(x * initSize, 9 * initSize, initSize, initSize);
    }
    context.restore();
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/tower.js
var tower_exports = {};
__export(tower_exports, {
  default: () => draw27,
  gesture: () => gesture27,
  parameter: () => parameter27,
  physics: () => physics27,
  rule: () => rule27
});
var rule27 = "Cross diagonal braces between tapering rails.";
var physics27 = "Cantilever sway";
var parameter27 = {
  label: "Mast height",
  min: 70,
  max: 220,
  initial: 160
};
var gesture27 = "Press near a mast to broadcast a radio signal.";
function draw27({ touch, context, rng, time = 0, detail = 160 }) {
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    let line_intersect = function(x1, y1, x2, y2, x3, y3, x4, y4) {
      var ua, ub, denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
      if (denom == 0) {
        return null;
      }
      ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
      ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;
      return {
        x: x1 + ua * (x2 - x1),
        y: y1 + ua * (y2 - y1),
        seg1: ua >= 0 && ua <= 1,
        seg2: ub >= 0 && ub <= 1
      };
    }, drawCrossStitch = function(lp, rightPole2, leftPole2) {
      var np;
      var x = 0;
      while (true) {
        var inL = x % 2 == 0 ? rightPole2 : leftPole2;
        var inT = x % 2 == 0 ? [
          [lp.x, lp.y],
          [lp.x + bW, lp.y - bW]
        ] : [
          [lp.x, lp.y],
          [lp.x - bW, lp.y - bW]
        ];
        np = line_intersect(
          inL[0][0],
          inL[0][1],
          inL[1][0],
          inL[1][1],
          inT[0][0],
          inT[0][1],
          inT[1][0],
          inT[1][1]
        );
        if (Math.abs(np.y) > ht) break;
        context.beginPath();
        context.moveTo(lp.x, lp.y);
        context.lineTo(np.x, np.y);
        context.stroke();
        lp = np;
        x = x + 1;
      }
    };
    var cut = height - height / 3;
    var grd = context.createLinearGradient(0, cut, 0, 0);
    grd.addColorStop(0, "rgb(255,173, 34)");
    grd.addColorStop(1, "rgb(0,144,243)");
    context.fillStyle = grd;
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#000";
    for (var z = 0; z < 5; z++) {
      context.save();
      context.translate(60 + 90 * z, cut);
      var ht = 60 + rng() * detail;
      if (time)
        context.transform(
          1,
          0,
          0.07 * Math.sin(time * 3 - z * 0.7) * ht / 220,
          1,
          0,
          0
        );
      if (p && Math.max(0, Math.min(4, Math.round((p.x - 70) / 90))) === z) {
        context.save();
        context.lineWidth = 2;
        for (let ring = 0; ring < 4; ring++) {
          const r = (p.age * 135 + ring * 44) % 176;
          context.globalAlpha = 1 - r / 176;
          context.strokeStyle = "#fff";
          context.beginPath();
          context.arc(10, -ht, r, 0, 7);
          context.stroke();
        }
        context.restore();
      }
      var bW = 20;
      var tW = bW - bW * rng();
      var leftPole = [
        [0, 0],
        [bW / 2 - tW / 2, 1 - ht]
      ];
      var rightPole = [
        [bW, 0],
        [bW / 2 + tW / 2, 1 - ht]
      ];
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(leftPole[0][0], leftPole[0][1]);
      context.lineTo(leftPole[1][0], leftPole[1][1]);
      context.stroke();
      context.beginPath();
      context.moveTo(rightPole[0][0], rightPole[0][1]);
      context.lineTo(rightPole[1][0], rightPole[1][1]);
      context.stroke();
      context.beginPath();
      context.moveTo(leftPole[1][0], leftPole[1][1]);
      context.lineTo(rightPole[1][0], rightPole[1][1]);
      context.stroke();
      context.lineWidth = 1;
      drawCrossStitch({ x: 0, y: 0 }, rightPole, leftPole);
      drawCrossStitch(
        { x: rightPole[0][0], y: rightPole[0][1] },
        rightPole,
        leftPole
      );
      var posi = 0.6 + rng() * 0.3;
      var armLength = bW * 0.5 + rng() * bW;
      var li = line_intersect(
        0,
        1 - ht * posi,
        bW,
        1 - ht * posi,
        leftPole[0][0],
        leftPole[0][1],
        leftPole[1][0],
        leftPole[1][1]
      );
      context.beginPath();
      context.moveTo(li.x, li.y);
      context.lineTo(li.x - armLength, li.y);
      context.stroke();
      if (rng() < 0.5) {
        context.arc(li.x - bW, li.y, bW / 3, 0, 2 * Math.PI, false);
        context.fill();
      } else {
        var rW = bW / 3;
        var rL = bW;
        context.fillRect(li.x - armLength - rW, li.y - rL / 2, rW, rL);
      }
      posi = 0.6 + rng() * 0.3;
      armLength = bW * 0.5 + rng() * bW;
      var li = line_intersect(
        0,
        1 - ht * posi,
        bW,
        1 - ht * posi,
        rightPole[0][0],
        rightPole[0][1],
        rightPole[1][0],
        rightPole[1][1]
      );
      context.beginPath();
      context.moveTo(li.x, li.y);
      context.lineTo(li.x + armLength, li.y);
      context.stroke();
      if (rng() < 0.5) {
        context.arc(li.x + bW, li.y, bW / 3, 0, 2 * Math.PI, false);
        context.fill();
      } else {
        var rW = bW / 3;
        var rL = bW;
        context.fillRect(li.x + armLength - rW, li.y - rL / 2, rW, rL);
      }
      context.restore();
    }
    context.fillRect(0, cut, width, height);
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/tri-nec.js
var tri_nec_exports = {};
__export(tri_nec_exports, {
  default: () => draw28,
  gesture: () => gesture28,
  parameter: () => parameter28,
  physics: () => physics28,
  rule: () => rule28
});
var rule28 = "Turn the necklace study into angular pendants.";
var physics28 = "Orbital drift";
var parameter28 = {
  label: "Pendant span",
  min: 8,
  max: 44,
  initial: 30
};
var gesture28 = "Spin a ring of triangles like a flywheel.";
function draw28({ touch, context, rng, time = 0, detail = 30 }) {
  let y;
  var rr = rng;
  function random() {
    var simplex = new simplex_noise_default(rr);
    var r2 = simplex.noise2D(6, 0.9);
    return Math.abs(r2);
  }
  if (touch)
    touch.pick = (x2, y2) => {
      const ring = touch.data.ring = { x: x2, y: y2, angle: 0 };
      touch.tasks.delete("spin");
      return {
        move(u, v) {
          ring.angle = (u - x2) * 2e-3 - (v - y2) * 9e-3;
        },
        end() {
          let velocity = ring.angle * 2;
          touch.run("spin", (dt) => {
            velocity *= Math.exp(-2.8 * dt);
            ring.angle += velocity * dt;
            return Math.abs(velocity) > 1e-3;
          });
        }
      };
    };
  const p = touch?.data.ring;
  const width = 500, height = 500;
  {
    var border = 20;
    context.strokeStyle = "#000";
    context.fillStyle = "black";
    context.fillRect(0, 0, width, width);
    context.save();
    context.translate(width, width / 2);
    var rr = [];
    var dd = [];
    var b = 40;
    var x = b;
    while (x < width) {
      var r = 2 + random() * detail;
      rr.push(r);
      dd.push(rr.reduce((partialSum, a2) => partialSum + a2, 0) * 2 + b - r);
      x += r;
    }
    for (var a = 0; a < dd.length; a++) {
      var lx = 0;
      var ly = 1 - dd[a];
      var z = ["rgba(229,228,39,", "rgba(0,128,65,"];
      var c = z[Math.floor(random() * z.length)];
      for (var theta = 0; theta <= Math.PI * 2 + 0.1; theta += 0.01) {
        x = dd[a] * Math.sin(theta);
        y = dd[a] * Math.cos(theta);
        var d = Math.sqrt(
          Math.pow(Math.max(lx, x) - Math.min(lx, x), 2) + Math.pow(Math.max(ly, y) - Math.min(ly, y), 2)
        );
        if (d > rr[a] * 2) {
          context.save();
          if (time) context.rotate(time * 0.3 * (100 / dd[a]) ** 1.5);
          if (p) {
            const f = Math.exp(
              -(((dd[a] - Math.hypot(p.x - 500, p.y - 250)) / 46) ** 2)
            );
            context.rotate(f * p.angle);
          }
          context.translate(x, y);
          context.rotate(theta + Math.PI * 3);
          context.beginPath();
          context.fillStyle = c + (width - dd[a] + 30) / width + ")";
          context.moveTo(0, 1 - rr[a]);
          context.lineTo(0, rr[a]);
          context.lineTo(rr[a], 0);
          context.fill();
          context.fill();
          context.closePath();
          context.restore();
          lx = x;
          ly = y;
        }
      }
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, border);
    context.fillRect(0, 0, border, height);
    context.fillRect(0, width - border, height, border);
    context.fillRect(width - border, 0, border, height);
  }
}

// code/triangles.js
var triangles_exports = {};
__export(triangles_exports, {
  default: () => draw29,
  gesture: () => gesture29,
  parameter: () => parameter29,
  physics: () => physics29,
  rule: () => rule29
});
var rule29 = "Outline adjoining triangles in sampled colours.";
var physics29 = "Coupled oscillators";
var parameter29 = { label: "Amplitude", min: 20, max: 100, initial: 60 };
var gesture29 = "Pull the fan of red threads through a single point.";
function draw29({ touch, context, rng, time = 0, detail = 60 }) {
  let mid;
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    var clr = [
      "#7dabda",
      "#e4c2d0",
      "#2c7c4c",
      "#648cac",
      "#b4ccce",
      "#315741"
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
      if (p) {
        const f = p.strength;
        context.quadraticCurveTo(
          (last[0] + mid[0]) * 0.5 * (1 - f) + (p.x + p.dx - 15) * f,
          (last[1] + mid[1]) * 0.5 * (1 - f) + (p.y + p.dy - 250) * f,
          mid[0],
          mid[1]
        );
      } else context.lineTo(mid[0], mid[1]);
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

// code/vase-pollen.js
var vase_pollen_exports = {};
__export(vase_pollen_exports, {
  default: () => draw30,
  gesture: () => gesture30,
  parameter: () => parameter30,
  physics: () => physics30,
  rule: () => rule30
});
var rule30 = "Keep pollen grains outside a protected central disk.";
var physics30 = "Vortex around a disk";
var parameter30 = {
  label: "Core radius",
  min: 25,
  max: 110,
  initial: 52
};
var gesture30 = "Drag the blue vase through the pollen to leave a golden smear.";
function draw30({ touch, context, rng, time = 0, detail = 52 }) {
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return r;
  }
  const width = 500, height = 500;
  {
    let disk = function() {
      context.fillStyle = tinycolor("rgb(157,215,233)").lighten(10).toString();
      context.beginPath();
      context.arc(1, 1, minRadius, 0, 2 * Math.PI);
      context.fill();
      context.fillStyle = tinycolor("rgb(0,99,126)").lighten(12).toString();
      context.beginPath();
      context.arc(1, 1, minRadius * 0.7, 0, 2 * Math.PI);
      context.fill();
      context.fillStyle = tinycolor("rgb(157,215,233)").lighten(0).toString();
      context.beginPath();
      context.arc(1, 1, minRadius * 0.5, 0, 2 * Math.PI);
      context.fill();
    };
    var maxRadius = 350;
    var minRadius = detail;
    context.save();
    const cx = 250 + random() * 50, cy = 250 + random() * 50;
    const vase = touch && (touch.data.vase ??= { x: 0, y: 0, trail: [] });
    if (touch)
      touch.pick = (x2, y) => {
        if (Math.hypot(x2 - cx - vase.x, y - cy - vase.y) > detail + 3) return;
        const ox = vase.x, oy = vase.y;
        return {
          move(u, v) {
            const nx = Math.max(21 + detail, Math.min(479 - detail, cx + ox + u - x2)) - cx;
            const ny = Math.max(21 + detail, Math.min(479 - detail, cy + oy + v - y)) - cy;
            const steps = Math.ceil(Math.hypot(nx - vase.x, ny - vase.y) / 4);
            for (let j = 0; j < steps; j++) {
              vase.trail.push([
                vase.x + (nx - vase.x) * j / steps,
                vase.y + (ny - vase.y) * j / steps
              ]);
            }
            vase.x = nx;
            vase.y = ny;
            if (vase.trail.length > 1200)
              vase.trail.splice(0, vase.trail.length - 1200);
          }
        };
      };
    context.translate(cx, cy);
    if (!vase?.trail.length) disk();
    for (var x = 0; x < 1e4; x++) {
      var a = Math.abs(rng()) * 2 * Math.PI;
      var d = Math.abs(rng()) * maxRadius;
      if (d < minRadius + 5) {
        d = minRadius + Math.abs(rng()) * 5 + 5;
      }
      if (d * random() < 1) {
        context.fillStyle = "rgb(231,204,75)";
        if (time) {
          a += time * 1.7 * (minRadius / d) ** 1.6;
          d += Math.min(6, d - minRadius - 3) * Math.sin(time * 2 + x);
        }
        context.fillRect(d * Math.cos(a), d * Math.sin(a), 2, 2);
      }
    }
    if (vase?.trail.length) {
      context.fillStyle = "#ffffff30";
      for (const [x2, y] of vase.trail) {
        context.beginPath();
        context.arc(x2, y, detail, 0, 7);
        context.fill();
      }
      context.fillStyle = "#e7bd2870";
      vase.trail.forEach(([x2, y], i) => {
        const [a2, b] = vase.trail[i + 1] ?? [vase.x, vase.y];
        for (let j = 0; j < 44; j++) {
          const phase = j * 2.4 + i * 0.014, r = detail * (0.22 + 0.79 * Math.abs(Math.sin(j * 17.4)));
          const px = x2 + r * Math.cos(phase), py = y + r * Math.sin(phase);
          context.beginPath();
          context.moveTo(px, py);
          context.lineTo(px + (a2 - x2) * 1.5, py + (b - y) * 1.5);
          context.strokeStyle = "#dfb72360";
          context.stroke();
          if (j % 3 === 0) context.fillRect(px, py, 2, 2);
        }
      });
      context.translate(vase.x, vase.y);
      disk();
    }
    context.restore();
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// code/wavy.js
var wavy_exports = {};
__export(wavy_exports, {
  default: () => draw31,
  gesture: () => gesture31,
  parameter: () => parameter31,
  physics: () => physics31,
  rule: () => rule31
});
var rule31 = "Draw successive lines towards shifting targets.";
var parameter31 = { label: "Line count", min: 5, max: 80, initial: 20 };
var physics31 = "Standing waves";
var gesture31 = "Pluck one trace and release it to send waves both ways.";
function draw31({ touch, context, rng, time = 0, detail = 20 }) {
  const noise = (next) => new simplex_noise_default(next).noise2D(6, 0.9);
  function random() {
    const r = rng.noise ? rng.noise(noise) : noise(rng);
    return r;
  }
  const p = touch?.pull;
  const width = 500, height = 500;
  {
    context.fillStyle = "white";
    context.fillRect(0, 0, width, width);
    for (var y = 1; y < detail; y++) {
      let wave = function(x2) {
        if (!plucked) return 0;
        const r = Math.abs(x2 - p.x), t = p.release || 0;
        return (p.dy - 24) * Math.exp(-(((r - t * 340) / 58) ** 2) - t * 3) * Math.cos(t * 21);
      };
      var target = y * (width / detail);
      const plucked = p && Math.round(p.y * detail / 500) === y;
      var yLoc = target;
      context.beginPath();
      context.moveTo(0, yLoc);
      var first = true;
      context.strokeStyle = "#666";
      for (var x = 0; x < width; x++) {
        if (Math.sqrt(
          Math.pow(x - width / 2, 2) + Math.pow(target - width / 2, 2)
        ) > 155) {
          if (!first) {
            context.stroke();
            context.lineWidth = 1;
            context.strokeStyle = "#666";
            context.beginPath();
            context.moveTo(x, yLoc);
            first = true;
          }
          context.lineTo(x, target + wave(x));
          continue;
        }
        if (first) {
          context.stroke();
          context.strokeStyle = "red";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(x, yLoc);
        }
        first = false;
        yLoc += random() * ((width - target) / width * 10);
        if (Math.abs((yLoc - target) / target) > 0.01) {
          yLoc += yLoc > target ? -1 : 1;
        }
        if (x - width) {
          yLoc += yLoc > target ? -1 : 1;
        }
        const envelope = Math.max(
          0,
          1 - ((x - 250) ** 2 + (target - 250) ** 2) / 155 ** 2
        );
        context.lineTo(
          x,
          yLoc + wave(x) + 12 * envelope * Math.sin(x * 0.08) * Math.sin(4 * time)
        );
      }
      context.stroke();
    }
    context.fillStyle = "#3C3C3B";
    context.fillRect(0, 0, width, 20);
    context.fillRect(0, 0, 20, height);
    context.fillRect(0, width - 20, height, 20);
    context.fillRect(width - 20, 0, 20, height);
  }
}

// dist/catalog.js
var catalog_default = { "buildings": buildings_exports, "clip-squares": clip_squares_exports, "cranes": cranes_exports, "dandylion": dandylion_exports, "first": first_exports, "grid": grid_exports, "hole": hole_exports, "image-process": image_process_exports, "lilly": lilly_exports, "loops": loops_exports, "mountains": mountains_exports, "neclace": neclace_exports, "office": office_exports, "palm": palm_exports, "patern-1": patern_1_exports, "patern-2": patern_2_exports, "plots-2": plots_2_exports, "plots": plots_exports, "ridge": ridge_exports, "scales": scales_exports, "second": second_exports, "skyline": skyline_exports, "splits": splits_exports, "square-web-2": square_web_2_exports, "square-web": square_web_exports, "squares": squares_exports, "tower": tower_exports, "tri-nec": tri_nec_exports, "triangles": triangles_exports, "vase-pollen": vase_pollen_exports, "wavy": wavy_exports };

// src/app.js
var $ = (q) => document.querySelector(q);
var form = $("form");
var names2 = Object.keys(catalog_default);
var query = new URLSearchParams(location.search);
var name = names2.includes(query.get("study")) ? query.get("study") : "splits";
function configure() {
  $("#gesture").textContent = catalog_default[name].gesture || "";
  $("#effect").textContent = catalog_default[name].physics || "";
  $("#motion").hidden = !catalog_default[name].physics;
  $("#parameter")?.remove();
  const p = catalog_default[name].parameter;
  if (!p) return;
  const label = document.createElement("label"), input = document.createElement("input");
  label.id = "parameter";
  Object.assign(input, {
    type: "range",
    name: "detail",
    min: p.min,
    max: p.max,
    defaultValue: p.initial
  });
  label.append(p.label, input);
  form.children[0].after(label);
}
configure();
for (const input of form.elements)
  if (query.has(input.name)) {
    if (input.type === "checkbox") {
      input.checked = query.get(input.name) === "1";
      continue;
    }
    input.value = query.get(input.name);
    if (!input.value || !input.validity.valid) input.value = input.defaultValue;
  }
function sequence(seed) {
  const source = (0, import_alea.default)(String(seed)), values = [];
  let position = 0;
  function sample(fn) {
    if (position === values.length) values.push(fn(source));
    return values[position++];
  }
  function rng() {
    return sample((next) => next());
  }
  rng.noise = sample;
  return () => {
    position = 0;
    return rng;
  };
}
var layers = /* @__PURE__ */ new WeakMap();
function render(canvas, size, id, options2 = {}, time = 0, rng = (0, import_alea.default)(String(options2.seed ?? 24)), touch) {
  const { angle = 0, zoom = 100, hue = 0, paper = "#ffffff" } = options2;
  const layer = layers.get(canvas) || document.createElement("canvas");
  layers.set(canvas, layer);
  layer.width = layer.height = canvas.width = canvas.height = size;
  const context = layer.getContext("2d");
  context.translate(size / 2, size / 2);
  context.rotate(angle * Math.PI / 180);
  context.scale(size * zoom / 5e4, size * zoom / 5e4);
  context.translate(-250, -250);
  touch?.frame(context);
  catalog_default[id].default({
    touch,
    context,
    rng,
    time,
    detail: options2.detail === void 0 ? void 0 : Number(options2.detail)
  });
  const output = canvas.getContext("2d");
  output.fillStyle = paper;
  output.fillRect(0, 0, size, size);
  output.filter = "hue-rotate(" + hue + "deg)";
  output.drawImage(layer, 0, 0);
}
var settings = () => Object.fromEntries(new FormData(form));
var session;
var frame;
var previous;
var rewind;
var options;
var elapsed = 0;
var surface = $("#print");
function paint() {
  render(surface, 1e3, name, options, elapsed, rewind(), session);
}
function wake() {
  if (frame) return;
  previous = performance.now();
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  const delta = now - previous;
  if (delta >= 1e3 / 60 - 1) {
    previous = now;
    const dt = Math.min(delta, 80) / 1e3;
    session.advance(dt);
    if (options.physics) elapsed += dt;
    paint();
  }
  frame = delta < 1e3 / 60 - 1 || options.physics || session.tasks.size ? requestAnimationFrame(tick) : null;
}
function play() {
  cancelAnimationFrame(frame);
  frame = null;
  const next = settings();
  if (!session || next.seed !== options.seed || next.detail !== options.detail) {
    session = new Touch();
    rewind = sequence(next.seed);
  }
  options = next;
  elapsed = options.physics ? 0.034 : 0;
  paint();
  if (options.physics || session.tasks.size) wake();
}
bind(surface, () => session, wake);
function update() {
  $("#number").textContent = "N\xBA " + String(names2.indexOf(name) + 1).padStart(2, "0") + " / " + names2.length;
  $("h1").textContent = name.replaceAll("-", " ");
  $("p").textContent = catalog_default[name].rule;
  play();
  history.replaceState(
    null,
    "",
    "?" + new URLSearchParams({ study: name, ...settings() })
  );
  for (const b of document.querySelectorAll("nav button"))
    b.setAttribute("aria-current", b.value === name);
  $("#share").textContent = "Copy link";
}
for (const id of names2) {
  const b = document.createElement("button"), c = document.createElement("canvas");
  b.value = id;
  b.append(c, id);
  $("nav").append(b);
  render(c, 260, id);
  b.onclick = () => {
    session = null;
    form.reset();
    name = id;
    configure();
    update();
    window.scrollTo(0, 0);
  };
}
form.oninput = () => {
  if (form.checkValidity()) update();
};
form.onsubmit = (e) => e.preventDefault();
$("#shuffle").onclick = () => {
  form.elements.seed.value = Math.floor(Math.random() * 1e6);
  update();
};
$("#reset").onclick = () => {
  session = null;
  form.reset();
  update();
};
$("#share").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $("#share").textContent = "Link copied";
  } catch {
    prompt("Copy edition URL", location.href);
  }
};
$("#save").onclick = () => {
  const c = document.createElement("canvas"), a = document.createElement("a");
  const snapshot = Object.assign(new Touch(), {
    data: session.data,
    pull: session.pull
  });
  render(c, 3e3, name, options, elapsed, rewind(), snapshot);
  c.toBlob((blob) => {
    a.href = URL.createObjectURL(blob);
    a.download = name + "-" + settings().seed + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
  });
};
$("#read").onclick = async () => {
  $("a").href = "code/" + name + ".js";
  $("pre").textContent = await (await fetch($("a").href)).text();
  $("dialog").showModal();
};
$("#close").onclick = () => $("dialog").close();
update();
