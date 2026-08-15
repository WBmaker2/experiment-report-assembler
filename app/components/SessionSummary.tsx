"use client";

import { useState } from "react";
import type { ExperimentReport } from "../content/types";
import { BackButton } from "./BackButton";

export function SessionSummary({
  reports,
  onBack,
  onRestart,
}: {
  reports: ExperimentReport[];
  onBack: () => void;
  onRestart: () => void;
}) {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const selectedReport = reports.find((item) => item.experimentId === selectedReportId);

  return (
    <section className="focus-panel session-panel">
      <BackButton onClick={onBack} label="마지막 리포트" />
      <span className="eyebrow">세 개의 실험 리포트 완성</span>
      <h1>본 것과 생각한 뜻을<br />잘 나누고 이어 보았어요.</h1>
      <div className="learning-summary">
        <article><b>◎</b><span>기록에서 사실을 찾았어요</span></article>
        <article><b>↗</b><span>해석을 사실과 연결했어요</span></article>
        <article><b>수치 + 단위</b><span>정확한 표현을 골랐어요</span></article>
      </div>
      <div className="report-tabs" aria-label="완성한 리포트 목록">
        {reports.map((item, index) => (
          <button
            type="button"
            className={selectedReportId === item.experimentId ? "active" : ""}
            aria-expanded={selectedReportId === item.experimentId}
            key={item.experimentId}
            onClick={() => setSelectedReportId((current) => (
              current === item.experimentId ? null : item.experimentId
            ))}
          >
            리포트 {index + 1} 다시 보기
          </button>
        ))}
      </div>
      {selectedReport && (
        <article className="completed-report-preview">
          <h2>{selectedReport.question}</h2>
          <span>관찰한 사실</span>
          <ul>{selectedReport.observations.map((item) => <li key={item}>{item}</li>)}</ul>
          <span>생각한 뜻</span>
          <p>{selectedReport.interpretation}</p>
          <span>정확한 결과 표현</span>
          <p>{selectedReport.preciseExpression}</p>
        </article>
      )}
      <p className="calm-note">보고서는 본 것과 생각한 뜻을 섞지 않고, 서로 어떻게 이어지는지 보여 줘요.</p>
      <button className="secondary-button" onClick={onRestart}>처음부터 다시 하기</button>
    </section>
  );
}
