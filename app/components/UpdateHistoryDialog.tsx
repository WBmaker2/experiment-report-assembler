"use client";

import { useEffect, useRef } from "react";
import { updateHistory } from "../content/experiments";

export function UpdateHistoryDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="dialog-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button ref={closeRef} className="icon-button" onClick={onClose} aria-label="업데이트 내역 닫기">×</button>
        <div className="section-kicker">작은 변화도 기록해요</div>
        <h2 id="changelog-title">업데이트 내역</h2>
        {updateHistory.map((entry) => (
          <article className="history-entry" key={`${entry.date}-${entry.title}`}>
            <time>{entry.date}</time>
            <h3>{entry.title}</h3>
            <p>{entry.detail}</p>
          </article>
        ))}
        <div className="teacher-note">
          <strong>선생님용 참고</strong>
          <p>실험 수치는 수업용 설계값입니다. 실제 실험에서는 기구와 환경에 따라 결과가 달라질 수 있어요.</p>
        </div>
      </section>
    </div>
  );
}
