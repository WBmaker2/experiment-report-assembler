"use client";

import { useState } from "react";
import type { ExperimentCase, ExperimentScene } from "../content/types";

function SceneDiagram({ scene }: { scene: ExperimentScene }) {
  if (scene.kind === "ball") {
    return (
      <div className="scene-visual ball-scene" aria-hidden="true">
        <div className={`ball level-${scene.level}`} />
        <div className="scale-platform" />
        <div className="scale-screen">{scene.value}{scene.unit}</div>
      </div>
    );
  }

  if (scene.kind === "syringe") {
    return (
      <div className="scene-visual syringe-scene" aria-hidden="true">
        <div className="syringe-body">
          <div className={`air-column level-${scene.level}`} />
          <span>공기</span>
        </div>
        <div className="syringe-tip">막힘</div>
      </div>
    );
  }

  return (
    <div className="scene-visual bottle-scene" aria-hidden="true">
      <div className={`balloon level-${scene.level}`} />
      <div className="bottle-neck" />
      <div className="bottle-body">공기</div>
      <div className="water-line">{scene.caption}</div>
    </div>
  );
}

export function RecordWindow({
  experiment,
  compact = false,
}: {
  experiment: ExperimentCase;
  compact?: boolean;
}) {
  const [sceneIndex, setSceneIndex] = useState(0);

  return (
    <section className={`record-window ${compact ? "record-window-compact" : ""}`} aria-labelledby="record-heading">
      <div className="section-kicker">실험 기록 창</div>
      <div className="record-heading-row">
        <h2 id="record-heading">{experiment.question}</h2>
        <span className="curriculum-tag">{experiment.curriculumCode} 부분 연결</span>
      </div>
      {!compact && (
        <ol className="procedure-list" aria-label="실험 절차">
          {experiment.procedureSteps.map((step, index) => (
            <li key={step}><span>{index + 1}</span>{step}</li>
          ))}
        </ol>
      )}
      <div className="scene-grid">
        {experiment.scenes.map((scene, index) => (
          <article className={`scene-card ${index === sceneIndex ? "mobile-active" : ""}`} key={scene.id} aria-label={scene.description}>
            <div className="scene-card-top">
              <span>{scene.label}</span>
              <strong>{scene.value}<small>{scene.unit}</small></strong>
            </div>
            <SceneDiagram scene={scene} />
            <p>{scene.caption}</p>
          </article>
        ))}
      </div>
      <div className="scene-pager" aria-label="실험 장면 이동">
        <button onClick={() => setSceneIndex((value) => Math.max(0, value - 1))} disabled={sceneIndex === 0}>← 이전 장면</button>
        <span>{sceneIndex + 1} / {experiment.scenes.length}</span>
        <button onClick={() => setSceneIndex((value) => Math.min(experiment.scenes.length - 1, value + 1))} disabled={sceneIndex === experiment.scenes.length - 1}>다음 장면 →</button>
      </div>
    </section>
  );
}
