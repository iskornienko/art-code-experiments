import assert from "node:assert/strict";
import v from "../src/vector.js";
assert.deepEqual(v.divide([0, 0], 0), [0, 0]);
assert.equal(v.norm(v.subtract([5, 6], [2, 2])), 5);
