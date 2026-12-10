// Marx Atlas v3 · 策展精读路线跨镜头步进导览条

import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';

export function LearningPathStepper() {
  const { activePathId, activePathStopIndex, index } = useAtlasStore();
  if (!activePathId || !index) return null;

  const pathObj = index.learningPaths.get(activePathId);
  if (!pathObj) return null;
  const stop = pathObj.stops[activePathStopIndex];
  if (!stop) return null;

  return (
    <div
      class="path-stepper-bar"
      role="region"
      aria-label={`策展精读路线：${pathObj.title_zh}`}
      style={{ borderTopColor: pathObj.accent_color }}
    >
      <div class="path-stepper-left">
        <span class="path-stepper-badge" style={{ background: pathObj.accent_color }}>
          <Compass size={11} strokeWidth={1.8} />
          <span>
            策展路线 · {activePathStopIndex + 1}/{pathObj.stops.length}
          </span>
        </span>
        <div class="path-stepper-text">
          <strong>
            {pathObj.title_zh} — {stop.title_zh}
          </strong>
          <span class="path-stepper-note">{stop.guide_note}</span>
        </div>
      </div>

      <div class="path-stepper-controls">
        <div class="path-stepper-dots" aria-hidden="true">
          {pathObj.stops.map((s, idx) => (
            <button
              key={s.order}
              type="button"
              class={`path-dot${idx === activePathStopIndex ? ' active' : ''}`}
              style={idx === activePathStopIndex ? { background: pathObj.accent_color } : undefined}
              title={`第 ${idx + 1} 站：${s.title_zh}`}
              onClick={() => atlasStore.goLearningPathStop(pathObj.id, idx)}
            />
          ))}
        </div>

        <button
          type="button"
          class="dossier-back-btn"
          disabled={activePathStopIndex === 0}
          onClick={() => atlasStore.goLearningPathStop(pathObj.id, activePathStopIndex - 1)}
        >
          <ChevronLeft size={13} />
          上一站
        </button>

        {activePathStopIndex < pathObj.stops.length - 1 ? (
          <button
            type="button"
            class="tour-btn"
            style={{
              background: pathObj.accent_color,
              borderColor: pathObj.accent_color,
              padding: '4px 10px',
            }}
            onClick={() => atlasStore.goLearningPathStop(pathObj.id, activePathStopIndex + 1)}
          >
            下一站
            <ChevronRight size={13} />
          </button>
        ) : (
          <button
            type="button"
            class="tour-btn"
            style={{
              background: pathObj.accent_color,
              borderColor: pathObj.accent_color,
              padding: '4px 10px',
            }}
            onClick={() => atlasStore.closeLearningPath()}
          >
            完成精读
          </button>
        )}

        <button
          type="button"
          class="dossier-close-btn"
          aria-label="退出策展路线"
          onClick={() => atlasStore.closeLearningPath()}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
