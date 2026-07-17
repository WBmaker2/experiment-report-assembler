import assert from "node:assert/strict";
import test from "node:test";
import { experiments } from "../app/content/experiments.ts";
import {
  buildReport,
  reviewEvidenceAnchor,
  reviewEvidenceLink,
  reviewStatementRole,
  validateExperimentBank,
} from "../app/domain.ts";

test("experiment bank keeps the reviewed content invariants", () => {
  assert.deepEqual(validateExperimentBank(experiments), []);
  assert.equal(experiments.length, 3);
  for (const experiment of experiments) {
    assert.equal(experiment.procedureSteps.length, 3);
    assert.equal(experiment.statements.filter((item) => item.role === "observation").length, 3);
    assert.equal(experiment.statements.filter((item) => item.role === "interpretation").length, 3);
    assert.equal(experiment.statements.filter((item) => item.supportStatus === "unsupported").length, 1);
  }
});

test("role and record-anchor reviews stay separate", () => {
  assert.equal(reviewStatementRole("observation", "observation"), "confirmed");
  assert.equal(reviewStatementRole("interpretation", "observation"), "reconsider-observation");
  assert.equal(reviewEvidenceAnchor(["weight-before"], "weight-before"), true);
  assert.equal(reviewEvidenceAnchor(["weight-before"], "weight-after"), false);
});

test("evidence links distinguish complete, partial, and unrelated choices", () => {
  const expected = ["ball-o1", "ball-o2"];
  assert.equal(reviewEvidenceLink(expected, ["ball-o1", "ball-o2"]), "supported");
  assert.equal(reviewEvidenceLink(expected, ["ball-o1"]), "partly-supported");
  assert.equal(reviewEvidenceLink(expected, ["ball-o3"]), "unrelated-facts");
});

test("reports are built only from the reviewed relation", () => {
  const report = buildReport(experiments[0]);
  assert.deepEqual(report.observations, [
    "두 번 모두 같은 공을 사용했다.",
    "저울값이 41.2g에서 42.0g으로 변했다.",
  ]);
  assert.match(report.interpretation, /공기의 무게/);
  assert.match(report.preciseExpression, /0\.8g/);
});
