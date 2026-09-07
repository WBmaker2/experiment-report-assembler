"use client";

import type { ExperimentCase, StatementCard } from "../content/types";
import type { StatementRole } from "../content/types";

type StatementActivityProps = {
  experiment: ExperimentCase;
  statement: StatementCard;
  statementIndex: number;
  selectedRole: StatementRole | null;
  selectedAnchors: string[];
  feedback: string;
  canAdvanceStatement: boolean;
  chooseRole: (role: StatementRole) => void;
  toggleAnchor: (anchorId: string) => void;
  checkAnchors: () => void;
  nextStatement: () => void;
};

export function StatementActivity({
  experiment,
  statement,
  statementIndex,
  selectedRole,
  selectedAnchors,
  feedback,
  canAdvanceStatement,
  chooseRole,
  toggleAnchor,
  checkAnchors,
  nextStatement,
}: StatementActivityProps) {
  return (
    <article className="statement-card">
      <span className="card-number">문장 카드 {statementIndex + 1}</span>
      <h2>{statement.text}</h2>
      <div className="role-buttons">
        <button className={selectedRole === "observation" ? "selected observation-choice" : ""} onClick={() => chooseRole("observation")}><b>◎</b><span>관찰 사실<small>기록에서 바로 가리킬 수 있어요</small></span></button>
        <button className={selectedRole === "interpretation" ? "selected interpretation-choice" : ""} onClick={() => chooseRole("interpretation")}><b>◌</b><span>해석<small>관찰한 사실을 보고 뜻이나 까닭을 생각해요</small></span></button>
      </div>
      {selectedRole === "observation" && statement.role === "observation" && (
        <fieldset className="anchor-picker">
          <legend>
            {statement.requiredAnchorIds.length > 1
              ? `비교할 기록 ${statement.requiredAnchorIds.length}개를 모두 골라 보세요.`
              : "기록의 어디에서 확인했나요?"}
          </legend>
          {experiment.evidenceAnchors.map((anchor) => (
            <label key={anchor.id}>
              <input
        type={statement.requiredAnchorIds.length > 1 ? "checkbox" : "radio"}
        name="anchor"
        checked={selectedAnchors.includes(anchor.id)}
        onChange={() => toggleAnchor(anchor.id)}
              />
              <span>{anchor.label}</span>
            </label>
          ))}
          <button
            className={`anchor-check-button ${selectedAnchors.length > 0 ? "gi-pulse" : ""}`}
            type="button"
            disabled={selectedAnchors.length === 0}
            onClick={checkAnchors}
          >
            고른 근거 확인하기
          </button>
        </fieldset>
      )}
      {feedback && <p className={`feedback ${canAdvanceStatement ? "success" : "warning"}`} role="status">{feedback}</p>}
      {canAdvanceStatement && <button className="primary-button gi-pulse" onClick={nextStatement}>{statementIndex === experiment.statements.length - 1 ? "사실과 해석 잇기" : "다음 문장"} <span>→</span></button>}
            </article>
  );
}
