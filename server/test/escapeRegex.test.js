import assert from "node:assert/strict";
import test from "node:test";
import { escapeRegex } from "../src/utils/escapeRegex.js";

test("search text is treated as literal regex content", () => {
  assert.equal(escapeRegex("Node.js (C++)", 100), "Node\\.js \\(C\\+\\+\\)");
});

test("search text is length limited before regex escaping", () => {
  assert.equal(escapeRegex("abcdef", 3), "abc");
});
