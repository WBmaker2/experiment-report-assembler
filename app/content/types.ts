export type StatementRole = "observation" | "interpretation";
export type SceneKind = "ball" | "syringe" | "bottle";

export interface EvidenceAnchor {
  id: string;
  label: string;
}

export interface ExperimentScene {
  id: string;
  label: string;
  description: string;
  kind: SceneKind;
  value: string;
  unit: string;
  caption: string;
  level: 1 | 2 | 3;
  anchorIds: readonly string[];
}

export interface StatementCard {
  id: string;
  text: string;
  role: StatementRole;
  requiredAnchorIds: readonly string[];
  evidenceHint?: string;
  supportStatus?: "supported" | "unsupported";
}

export interface ReviewedEvidenceLink {
  id: string;
  interpretationId: string;
  observationIds: readonly [string, string];
  explanation: string;
}

export interface PrecisionChoice {
  vague: string;
  precise: string;
  hint: string;
}

export interface ExperimentCase {
  id: string;
  number: number;
  title: string;
  curriculumCode: string;
  question: string;
  procedureSteps: readonly [string, string, string];
  methodSummary: string;
  scenes: readonly ExperimentScene[];
  evidenceAnchors: readonly EvidenceAnchor[];
  statements: readonly StatementCard[];
  reviewedLink: ReviewedEvidenceLink;
  unsupportedExplanation: string;
  precisionChoice: PrecisionChoice;
}

export interface ExperimentReport {
  experimentId: string;
  question: string;
  method: string;
  observations: readonly [string, string];
  interpretation: string;
  relationText: string;
  preciseExpression: string;
}
