"use client";

import { useRef, useState } from "react";
import { BackButton } from "./components/BackButton";
import { RecordWindow } from "./components/RecordWindow";
import { SessionSummary } from "./components/SessionSummary";
import { UpdateHistoryDialog } from "./components/UpdateHistoryDialog";
import { experiments } from "./content/experiments";
import type { ExperimentReport, StatementRole } from "./content/types";
import {
  buildReport,
  reviewEvidenceAnchors,
  reviewEvidenceLink,
  reviewStatementRole,
} from "./domain";

type Phase =
  | "start"
  | "tutorial"
  | "record"
  | "statement"
  | "link"
  | "unsupported"
  | "report"
  | "precision"
  | "summary"
  | "session";

const phaseStep: Record<Phase, number> = {
  start: -1,
  tutorial: -1,
  record: 0,
  statement: 1,
  link: 2,
  unsupported: 2,
  report: 3,
  precision: 3,
  summary: 3,
  session: 4,
};

const steps = ["기록 보기", "사실 찾기", "해석 잇기", "리포트"];

export default function ExperimentReportApp() {
  const [phase, setPhase] = useState<Phase>("start");
  const [caseIndex, setCaseIndex] = useState(0);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [statementIndex, setStatementIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState<StatementRole | null>(null);
  const [selectedAnchors, setSelectedAnchors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [canAdvanceStatement, setCanAdvanceStatement] = useState(false);
  const [selectedFacts, setSelectedFacts] = useState<string[]>([]);
  const [linkFeedback, setLinkFeedback] = useState("");
  const [linkConfirmed, setLinkConfirmed] = useState(false);
  const [observationLayer, setObservationLayer] = useState(false);
  const [interpretationLayer, setInterpretationLayer] = useState(false);
  const [layersReviewed, setLayersReviewed] = useState(false);
  const [precisionFeedback, setPrecisionFeedback] = useState("");
  const [precisionConfirmed, setPrecisionConfirmed] = useState(false);
  const [reports, setReports] = useState<ExperimentReport[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const historyButtonRef = useRef<HTMLButtonElement>(null);

  const experiment = experiments[caseIndex];
  const statement = experiment.statements[statementIndex];
  const supportedInterpretation = experiment.statements.find(
    (item) => item.id === experiment.reviewedLink.interpretationId,
  )!;
  const unsupportedInterpretation = experiment.statements.find(
    (item) => item.supportStatus === "unsupported",
  )!;
  const observations = experiment.statements.filter((item) => item.role === "observation");
  const report = buildReport(experiment);
  const currentStep = phaseStep[phase];

  function closeHistory() {
    setShowHistory(false);
    window.setTimeout(() => historyButtonRef.current?.focus(), 0);
  }

  function resetCase(nextIndex: number) {
    setCaseIndex(nextIndex);
    setStatementIndex(0);
    setSelectedRole(null);
    setSelectedAnchors([]);
    setFeedback("");
    setCanAdvanceStatement(false);
    setSelectedFacts([]);
    setLinkFeedback("");
    setLinkConfirmed(false);
    setObservationLayer(false);
    setInterpretationLayer(false);
    setLayersReviewed(false);
    setPrecisionFeedback("");
    setPrecisionConfirmed(false);
  }

  function resetSession() {
    resetCase(0);
    setReports([]);
    setTutorialStep(0);
    setPhase("start");
  }

  function chooseRole(role: StatementRole) {
    setSelectedRole(role);
    setSelectedAnchors([]);
    setCanAdvanceStatement(false);
    const result = reviewStatementRole(statement.role, role);
    if (result === "reconsider-observation") {
      setFeedback("이 문장은 기록에 없는 까닭이나 뜻을 덧붙여요. 무엇을 보고 그렇게 생각했는지 살펴보세요.");
      return;
    }
    if (result === "reconsider-interpretation") {
      setFeedback("이 문장은 기록에 보이는 숫자나 상태를 그대로 말해요. 손가락으로 가리킬 수 있는지 살펴보세요.");
      return;
    }
    if (statement.role === "observation") {
      setFeedback("맞아요. 이제 문장이 말하는 숫자나 상태를 기록에서 찾아보세요.");
    } else {
      setFeedback("관찰 사실이 무엇을 뜻하는지 설명한 문장이에요.");
      setCanAdvanceStatement(true);
    }
  }

  function toggleAnchor(anchorId: string) {
    setSelectedAnchors((current) => {
      if (statement.requiredAnchorIds.length === 1) return [anchorId];
      return current.includes(anchorId)
        ? current.filter((item) => item !== anchorId)
        : [...current, anchorId];
    });
    setFeedback("");
    setCanAdvanceStatement(false);
  }

  function checkAnchors() {
    const result = reviewEvidenceAnchors(
      statement.requiredAnchorIds,
      selectedAnchors,
    );
    if (result === "confirmed") {
      setFeedback(
        statement.requiredAnchorIds.length > 1
          ? "맞아요. 비교에 필요한 기록을 빠짐없이 찾았어요."
          : "기록에서 직접 확인한 위치를 잘 찾았어요.",
      );
      setCanAdvanceStatement(true);
      return;
    }
    setFeedback(statement.evidenceHint ?? "문장이 말하는 기록을 다시 찾아보세요.");
    setCanAdvanceStatement(false);
  }

  function nextStatement() {
    setSelectedRole(null);
    setSelectedAnchors([]);
    setFeedback("");
    setCanAdvanceStatement(false);
    if (statementIndex === experiment.statements.length - 1) {
      setPhase("link");
    } else {
      setStatementIndex((value) => value + 1);
    }
  }

  function toggleFact(id: string) {
    setSelectedFacts((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length === 2) return current;
      return [...current, id];
    });
    setLinkFeedback("");
    setLinkConfirmed(false);
  }

  function checkLink() {
    const result = reviewEvidenceLink(
      experiment.reviewedLink.observationIds,
      selectedFacts,
    );
    if (result === "supported") {
      setLinkFeedback(`두 사실이 이 해석을 함께 뒷받침해요. ${experiment.reviewedLink.explanation}`);
      setLinkConfirmed(true);
    } else if (result === "partly-supported") {
      const missingId = experiment.reviewedLink.observationIds.find(
        (id) => !selectedFacts.includes(id),
      );
      const missing = observations.find((item) => item.id === missingId);
      setLinkFeedback(
        missing
          ? `좋아요. 이제 “${missing.text}” 기록도 골라 보세요.`
          : "좋아요. 해석을 받치는 다른 기록도 하나 더 골라 보세요.",
      );
    } else {
      setLinkFeedback("이 사실들은 다른 내용을 보여 줘요. 해석 속 낱말과 기록을 다시 이어 보세요.");
    }
  }

  function revealReviewedLink() {
    setSelectedFacts([...experiment.reviewedLink.observationIds]);
    setLinkFeedback(`도움 연결을 보여 줄게요. ${experiment.reviewedLink.explanation}`);
    setLinkConfirmed(true);
  }

  function selectPrecision(precise: boolean) {
    if (precise) {
      setPrecisionFeedback("좋아요. 수치와 조건이 드러나서 실험 결과를 정확히 알 수 있어요.");
      setPrecisionConfirmed(true);
      setReports((current) => {
        const withoutCurrent = current.filter((item) => item.experimentId !== experiment.id);
        return [...withoutCurrent, report];
      });
    } else {
      setPrecisionFeedback(experiment.precisionChoice.hint);
      setPrecisionConfirmed(false);
    }
  }

  function goToNextCase() {
    if (caseIndex === experiments.length - 1) {
      setPhase("session");
      return;
    }
    resetCase(caseIndex + 1);
    setPhase("record");
  }

  function goBack() {
    if (phase === "tutorial") {
      setFeedback("");
      if (tutorialStep > 0) setTutorialStep((value) => value - 1);
      else setPhase("start");
      return;
    }
    if (phase === "record") {
      if (caseIndex === 0) {
        setTutorialStep(1);
        setPhase("tutorial");
      } else {
        resetCase(caseIndex - 1);
        setPhase("summary");
      }
      return;
    }
    if (phase === "statement") {
      setSelectedRole(null);
      setSelectedAnchors([]);
      setFeedback("");
      setCanAdvanceStatement(false);
      if (statementIndex > 0) setStatementIndex((value) => value - 1);
      else setPhase("record");
      return;
    }
    if (phase === "link") {
      setStatementIndex(experiment.statements.length - 1);
      setSelectedRole(null);
      setSelectedAnchors([]);
      setFeedback("");
      setCanAdvanceStatement(false);
      setPhase("statement");
      return;
    }
    if (phase === "unsupported") setPhase("link");
    if (phase === "report") setPhase("unsupported");
    if (phase === "precision") setPhase("report");
    if (phase === "summary") setPhase("precision");
    if (phase === "session") {
      resetCase(experiments.length - 1);
      setPhase("summary");
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <a href="#learning-area" className="skip-link">학습 활동으로 바로 가기</a>
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">▱</span>
          <div>
            <p>관찰과 해석을 잇는 곳</p>
            <span>실험 리포트 조립소</span>
          </div>
        </div>
        <button ref={historyButtonRef} className="history-button" onClick={() => setShowHistory(true)}>
          <span className="history-wide">업데이트 내역</span>
          <span className="history-narrow">새 소식</span>
        </button>
      </header>

      {currentStep >= 0 && currentStep < 4 && (
        <nav className="stepper" aria-label="활동 진행 단계">
          {steps.map((step, index) => (
            <span key={step} className={index === currentStep ? "active" : index < currentStep ? "done" : ""}>
              <b>{index < currentStep ? "✓" : index + 1}</b>{step}
            </span>
          ))}
        </nav>
      )}

      <div id="learning-area" className="learning-area">
        {phase === "start" && (
          <section className="hero-panel">
            <div className="hero-copy">
              <span className="eyebrow">초등 4학년 · 국어 × 과학</span>
              <h1><span>본 것과 생각한 뜻을</span><em>나누고, 다시 이어 봐요.</em></h1>
              <p>실험 기록에서 눈으로 확인한 사실을 찾아요. 그 사실이 뜻하는 것도 이어 봐요.</p>
              <button className="primary-button" onClick={() => setPhase("tutorial")}>두 질문부터 배워 보기 <span>→</span></button>
              <p className="privacy-line">이름·학번·사진을 받지 않고, 새로고침하면 처음으로 돌아가요.</p>
            </div>
            <div className="hero-film" aria-label="관찰 사실과 해석의 관계 예시">
              <div className="film-card observation-film">
                <span>관찰 사실</span>
                <strong>기록에서 바로<br />가리킬 수 있나요?</strong>
                <div className="film-example"><b>41.2g</b><i>눈으로 확인</i></div>
              </div>
              <div className="film-arrow" aria-hidden="true">→</div>
              <div className="film-card interpretation-film">
                <span>해석</span>
                <strong>그 사실이 무엇을<br />뜻하나요?</strong>
                <div className="film-example"><b>그래서…</b><i>근거로 설명</i></div>
              </div>
            </div>
          </section>
        )}

        {phase === "tutorial" && tutorialStep === 0 && (
          <section className="focus-panel tutorial-panel">
            <BackButton onClick={goBack} label="첫 화면" />
            <div className="section-kicker">30초 안내 활동</div>
            <h1>기록에서 바로 가리킬 수 있는 문장은?</h1>
            <div className="tutorial-scale" aria-label="공이 놓인 저울에 41.2그램이 표시됨">
              <div className="mini-ball" /><div className="mini-scale">41.2 <small>g</small></div>
            </div>
            <div className="choice-stack">
              <button onClick={() => setTutorialStep(1)}>저울에 41.2g이라고 표시되었다.</button>
              <button onClick={() => setFeedback("‘공기의 무게’는 기록을 보고 생각한 뜻이에요. 화면에 그대로 적혀 있는 문장을 찾아보세요.")}>공기가 무게를 더한 것 같다.</button>
            </div>
            {feedback && <p className="feedback warning" role="status">{feedback}</p>}
          </section>
        )}

        {phase === "tutorial" && tutorialStep === 1 && (
          <section className="focus-panel tutorial-panel">
            <BackButton onClick={goBack} label="앞 질문" />
            <div className="section-kicker">두 질문을 기억해요</div>
            <h1>같은 기록, 다른 역할</h1>
            <div className="concept-grid">
              <article className="concept-card observation-card"><span>관찰 사실</span><h2>저울에 41.2g이라고 표시되었다.</h2><p>숫자가 있는 곳을 손가락으로 가리킬 수 있어요.</p></article>
              <article className="concept-card interpretation-card"><span>해석</span><h2>공기가 무게를 더한 것 같다.</h2><p>관찰한 사실이 무엇을 뜻하는지 설명해요.</p></article>
            </div>
            <p className="calm-note">해석은 ‘생각’이라고 해서 틀린 것이 아니에요. 근거와 잘 이어지는지 살펴봐요.</p>
            <button className="primary-button" onClick={() => { setFeedback(""); setPhase("record"); }}>첫 번째 실험 기록 보기 <span>→</span></button>
          </section>
        )}

        {phase === "record" && (
          <section className="case-layout">
            <BackButton onClick={goBack} />
            <div className="case-heading"><span>실험 {experiment.number} / 3</span><h1>{experiment.title}</h1><p>절차와 조건을 천천히 비교해 보세요.</p></div>
            <RecordWindow experiment={experiment} />
            <div className="bottom-action"><p>질문: <strong>무엇을 같게 했고, 무엇이 달라졌나요?</strong></p><button className="primary-button" onClick={() => setPhase("statement")}>기록 다 봤어요 <span>→</span></button></div>
          </section>
        )}

        {phase === "statement" && (
          <section className="case-layout statement-layout">
            <BackButton onClick={goBack} label={statementIndex > 0 ? "앞 문장" : "실험 기록"} />
            <div className="case-heading compact"><span>문장 {statementIndex + 1} / {experiment.statements.length}</span><h1>이 문장은 어떤 역할일까요?</h1></div>
            <RecordWindow experiment={experiment} compact />
            <article className="statement-card">
              <span className="card-number">문장 카드 {statementIndex + 1}</span>
              <h2>{statement.text}</h2>
              <div className="role-buttons">
                <button className={selectedRole === "observation" ? "selected observation-choice" : ""} onClick={() => chooseRole("observation")}><b>◎</b><span>관찰 사실<small>기록에서 바로 가리킬 수 있어요</small></span></button>
                <button className={selectedRole === "interpretation" ? "selected interpretation-choice" : ""} onClick={() => chooseRole("interpretation")}><b>◌</b><span>해석<small>사실이 뜻하는 바를 설명해요</small></span></button>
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
                    className="anchor-check-button"
                    type="button"
                    disabled={selectedAnchors.length === 0}
                    onClick={checkAnchors}
                  >
                    고른 근거 확인하기
                  </button>
                </fieldset>
              )}
              {feedback && <p className={`feedback ${canAdvanceStatement ? "success" : "warning"}`} role="status">{feedback}</p>}
              {canAdvanceStatement && <button className="primary-button" onClick={nextStatement}>{statementIndex === experiment.statements.length - 1 ? "근거 다리 놓기" : "다음 문장"} <span>→</span></button>}
            </article>
          </section>
        )}

        {phase === "link" && (
          <section className="focus-panel bridge-panel">
            <BackButton onClick={goBack} label="문장 다시 보기" />
            <div className="section-kicker">근거 다리 놓기 · 실험 {experiment.number}</div>
            <h1>이 해석을 받치는 관찰 사실 두 개는?</h1>
            <article className="target-interpretation"><span>해석</span><h2>{supportedInterpretation.text}</h2></article>
            <div className="bridge-line" aria-hidden="true"><i /><i /></div>
            <div className="fact-options">
              {observations.map((item) => (
                <label key={item.id} className={selectedFacts.includes(item.id) ? "selected" : ""}>
                  <input type="checkbox" checked={selectedFacts.includes(item.id)} onChange={() => toggleFact(item.id)} />
                  <span><b>관찰 사실</b>{item.text}</span>
                </label>
              ))}
            </div>
            <p className="selection-count">{selectedFacts.length} / 2개 선택</p>
            {linkFeedback && <p className={`feedback ${linkConfirmed ? "success" : "warning"}`} role="status">{linkFeedback}</p>}
            <div className="button-row">
              <button className="secondary-button" onClick={checkLink} disabled={selectedFacts.length === 0}>연결 살펴보기</button>
              {linkFeedback && !linkConfirmed && <button className="text-button" onClick={revealReviewedLink}>도움 연결 보기</button>}
              {linkConfirmed && <button className="primary-button" onClick={() => setPhase("unsupported")}>다음 <span>→</span></button>}
            </div>
          </section>
        )}

        {phase === "unsupported" && (
          <section className="focus-panel unsupported-panel">
            <BackButton onClick={goBack} label="근거 연결" />
            <div className="section-kicker">이 기록만으로 알 수 있을까?</div>
            <h1>해석이라고 모두 틀린 것도, 모두 쓸 수 있는 것도 아니에요.</h1>
            <article className="unsupported-card"><span>지금 기록으로는 근거 부족</span><h2>{unsupportedInterpretation.text}</h2><p>{experiment.unsupportedExplanation}</p></article>
            <p className="calm-note">이 문장을 ‘거짓’이라고 외우지 않아요. 지금 본 기록 안에 뒷받침할 사실이 있는지 살피는 거예요.</p>
            <button className="primary-button" onClick={() => setPhase("report")}>리포트 필름 보기 <span>→</span></button>
          </section>
        )}

        {phase === "report" && (
          <section className="focus-panel report-panel">
            <BackButton onClick={goBack} />
            <div className="section-kicker">리포트 겹쳐 보기</div>
            <h1>본 사실 위에 생각한 뜻을 이어 볼까요?</h1>
            <div className="layer-controls"><button className={observationLayer ? "active" : ""} onClick={() => setObservationLayer((value) => !value)}>◎ 관찰 필름</button><button className={interpretationLayer ? "active" : ""} onClick={() => setInterpretationLayer((value) => !value)}>◌ 해석 필름</button><button className="overlap-button" onClick={() => { setObservationLayer(true); setInterpretationLayer(true); setLayersReviewed(true); }}>두 필름 겹치기</button></div>
            <article className="report-sheet">
              <div className="report-fixed"><span>질문</span><p>{report.question}</p><span>방법</span><p>{report.method}</p></div>
              {observationLayer && <div className="report-layer observation-layer"><span>관찰한 사실</span><ul>{report.observations.map((item) => <li key={item}>{item}</li>)}</ul></div>}
              {interpretationLayer && <div className="report-layer interpretation-layer"><span>사실로부터 해석한 내용</span><p>{report.interpretation}</p>{observationLayer && <small>↑ 두 관찰 사실이 이 해석을 뒷받침해요.</small>}</div>}
            </article>
            <p className="relation-text">{observationLayer && interpretationLayer ? report.relationText : "버튼을 눌러 두 역할을 따로 보고, 함께 겹쳐 보세요."}</p>
            {layersReviewed && <button className="primary-button" onClick={() => setPhase("precision")}>정확한 표현 고르기 <span>→</span></button>}
          </section>
        )}

        {phase === "precision" && (
          <section className="focus-panel precision-panel">
            <BackButton onClick={goBack} label="리포트 필름" />
            <div className="section-kicker">마지막 점검</div>
            <h1>실험 결과를 더 정확하게 알 수 있는 문장은?</h1>
            <div className="precision-options"><button onClick={() => selectPrecision(false)}>{experiment.precisionChoice.vague}</button><button onClick={() => selectPrecision(true)}>{experiment.precisionChoice.precise}</button></div>
            {precisionFeedback && <p className={`feedback ${precisionConfirmed ? "success" : "warning"}`} role="status">{precisionFeedback}</p>}
            {precisionConfirmed && <button className="primary-button" onClick={() => setPhase("summary")}>완성 리포트 확인 <span>→</span></button>}
          </section>
        )}

        {phase === "summary" && (
          <section className="focus-panel completed-panel">
            <BackButton onClick={goBack} label="정확한 표현" />
            <div className="completion-mark" aria-hidden="true">✓</div><div className="section-kicker">실험 {experiment.number} 리포트 완성</div><h1>{experiment.title}</h1>
            <article className="final-report"><section><span>질문</span><p>{report.question}</p></section><section><span>방법</span><p>{report.method}</p></section><section><span>관찰한 사실</span><ul>{report.observations.map((item) => <li key={item}>{item}</li>)}</ul></section><section><span>사실로부터 해석한 내용</span><p>{report.interpretation}</p></section><section className="precise-result"><span>정확한 결과 표현</span><p>{report.preciseExpression}</p></section></article>
            <button className="primary-button" onClick={goToNextCase}>{caseIndex === experiments.length - 1 ? "학습 마무리 보기" : "다음 실험으로"} <span>→</span></button>
          </section>
        )}

        {phase === "session" && (
          <SessionSummary reports={reports} onBack={goBack} onRestart={resetSession} />
        )}
      </div>

      <footer><p>실제 실험을 대신하지 않는 읽기·해석 활동이에요.</p><p>서버·로그인·개인정보 저장 없이 동작해요.</p></footer>
      {showHistory && <UpdateHistoryDialog onClose={closeHistory} />}
    </main>
  );
}
