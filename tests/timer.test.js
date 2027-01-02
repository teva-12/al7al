const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const code = require("node:fs").readFileSync(__dirname + "/../extension/timer.js", "utf8");
const next = vm.runInNewContext(code + ";nextMinutes");

test("timer grows on success and shrinks on giving up, within limits", () => {
  assert.strictEqual(next(5, true), 10);
  assert.strictEqual(next(45, true), 45);
  assert.strictEqual(next(20, false), 15);
  assert.strictEqual(next(5, false), 5);
});
