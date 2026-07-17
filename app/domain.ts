import type {
  ExperimentCase,
  ExperimentReport,
  StatementRole,
} from "./content/types";

export type RoleReview = "confirmed" | "reconsider-observation" | "reconsider-interpretation";
export type LinkReview = "supported" | "partly-supported" | "unrelated-facts";

export function reviewStatementRole(
  expected: StatementRole,
  selected: StatementRole,
): RoleReview {
  if (expected === selected) return "confirmed";
  return selected === "observation"
    ? "reconsider-observation"
    : "reconsider-interpretation";
}

export function reviewEvidenceAnchor(
  allowedAnchorIds: readonly string[],
  selectedAnchorId: string,
): boolean {
  return allowedAnchorIds.includes(selectedAnchorId);
}

export function reviewEvidenceLink(
  expectedObservationIds: readonly [string, string],
  selectedObservationIds: readonly string[],
): LinkReview {
  const expected = new Set(expectedObservationIds);
  const matchingCount = selectedObservationIds.filter((id) => expected.has(id)).length;
  if (matchingCount === 2 && selectedObservationIds.length === 2) return "supported";
  if (matchingCount > 0) return "partly-supported";
  return "unrelated-facts";
}

export function getStatement(experiment: ExperimentCase, id: string) {
  const statement = experiment.statements.find((item) => item.id === id);
  if (!statement) throw new Error(`UNKNOWN_STATEMENT:${id}`);
  return statement;
}

export function buildReport(experiment: ExperimentCase): ExperimentReport {
  const [firstId, secondId] = experiment.reviewedLink.observationIds;
  const first = getStatement(experiment, firstId);
  const second = getStatement(experiment, secondId);
  const interpretation = getStatement(
    experiment,
    experiment.reviewedLink.interpretationId,
  );

  return {
    experimentId: experiment.id,
    question: experiment.question,
    method: experiment.methodSummary,
    observations: [first.text, second.text],
    interpretation: interpretation.text,
    relationText: `${first.text} 그리고 ${second.text} 이 두 사실이 해석을 뒷받침한다.`,
    preciseExpression: experiment.precisionChoice.precise,
  };
}

export function validateExperimentBank(bank: readonly ExperimentCase[]): string[] {
  const errors: string[] = [];
  if (bank.length !== 3) errors.push("본 실험은 정확히 3개여야 합니다.");

  const allIds = new Set<string>();
  for (const experiment of bank) {
    if (experiment.procedureSteps.length !== 3) errors.push(`${experiment.id}:절차`);
    const observations = experiment.statements.filter((item) => item.role === "observation");
    const interpretations = experiment.statements.filter((item) => item.role === "interpretation");
    if (observations.length !== 3) errors.push(`${experiment.id}:관찰 사실`);
    if (interpretations.length !== 3) errors.push(`${experiment.id}:해석`);

    for (const item of experiment.statements) {
      if (allIds.has(item.id)) errors.push(`중복 ID:${item.id}`);
      allIds.add(item.id);
      if (item.role === "observation" && item.allowedAnchorIds.length === 0) {
        errors.push(`${item.id}:근거 위치 없음`);
      }
      if (item.role === "interpretation" && item.allowedAnchorIds.length > 0) {
        errors.push(`${item.id}:해석에 직접 위치가 있음`);
      }
    }
  }
  return errors;
}
