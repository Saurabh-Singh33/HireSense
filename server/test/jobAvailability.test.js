import assert from "node:assert/strict";
import test from "node:test";
import { availableJobFilter } from "../src/utils/jobAvailability.js";

test("available jobs must be published and not past their application deadline", () => {
  const now = new Date("2027-01-01T00:00:00.000Z");
  const filter = availableJobFilter(now);

  assert.equal(filter.status, "published");
  assert.deepEqual(filter.$or, [
    { applicationDeadline: null },
    { applicationDeadline: { $gt: now } }
  ]);
});
