import assert from "node:assert/strict";
import test from "node:test";
import { createApplicationSchema, updateApplicationSchema } from "../src/validators/applicationValidator.js";

const jobId = "507f1f77bcf86cd799439011";

test("candidate applications may only be created as Saved or Applied", () => {
  assert.equal(createApplicationSchema.safeParse({ jobId }).success, true);
  assert.equal(createApplicationSchema.safeParse({ jobId, status: "Applied" }).success, true);
  for (const status of ["Interview", "Rejected", "Offered"]) {
    assert.equal(createApplicationSchema.safeParse({ jobId, status }).success, false);
  }
});

test("candidate updates cannot set recruiter-managed statuses", () => {
  assert.equal(updateApplicationSchema.safeParse({ status: "Saved" }).success, true);
  assert.equal(updateApplicationSchema.safeParse({ status: "Applied" }).success, true);
  for (const status of ["Interview", "Rejected", "Offered"]) {
    assert.equal(updateApplicationSchema.safeParse({ status }).success, false);
  }
});
