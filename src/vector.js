export default {
  subtract: (a, b) => a.map((x, i) => x - b[i]),
  add: (a, b) => a.map((x, i) => x + b[i]),
  multiply: (k, a) => a.map((x) => x * k),
  divide: (a, k) => a.map((x) => (k ? x / k : 0)),
  norm: (a) => Math.hypot(...a),
};
