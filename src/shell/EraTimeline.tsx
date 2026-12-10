// Marx Atlas v3.5 · 博物馆黄铜与朱砂编年光轨标尺
// - 在镜头 2「西欧流亡图」严格锁定 1818–1883（杜绝 1924 苏联穿帮）
// - 刻度下方标示关键历史地标（特里尔、巴黎手稿、共产党宣言、资本论、伦敦）
// - 自适应暗展厅（黑曜石磨砂玻璃 + 古铜金线 + 发光朱砂圆珠）与明书房主题

import { useEffect, useRef } from 'preact/hooks';
import { Pause, Play } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';
import type { ItineraryStop } from '../types/atlas.ts';

const LIFETIME_RANGE: [number, number] = [1818, 1883];
const PANORAMIC_RANGE: [number, number] = [1770, 2005];

const LIFETIME_TICKS: Array<{ year: number; caption?: string; key?: boolean }> = [
  { year: 1818, caption: '特里尔出生', key: true },
  { year: 1836, caption: '柏林求学' },
  { year: 1844, caption: '巴黎手稿', key: true },
  { year: 1848, caption: '共产党宣言', key: true },
  { year: 1859, caption: '伦敦导言' },
  { year: 1864, caption: '第一国际' },
  { year: 1867, caption: '《资本论》', key: true },
  { year: 1871, caption: '巴黎公社' },
  { year: 1875, caption: '哥达批判' },
  { year: 1883, caption: '逝世伦敦', key: true },
];

const PANORAMIC_TICKS: Array<{ year: number; caption?: string; key?: boolean }> = [
  { year: 1770, caption: '黑格尔生' },
  { year: 1818, caption: '马克思生', key: true },
  { year: 1848, caption: '宣言出版', key: true },
  { year: 1867, caption: '资本论', key: true },
  { year: 1883, caption: '逝世伦敦', key: true },
  { year: 1923, caption: '西方马兴起' },
  { year: 1965, caption: '保卫马克思' },
  { year: 2005, caption: '当代回响' },
];

function findPlaceAtYear(
  year: number,
  itinerary: ItineraryStop[],
  places: Map<string, { name_zh: string }>,
): string | null {
  if (year < 1818 || year > 1883) return null;
  for (let i = itinerary.length - 1; i >= 0; i--) {
    const s = itinerary[i];
    if (year >= s.year_start && year <= s.year_end) {
      return places.get(s.place_id)?.name_zh ?? null;
    }
  }
  return '伦敦';
}

export function EraTimeline() {
  const { dataset, index, activeLens, cursorYear, timelineScope, isPlaying } = useAtlasStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const lockedLifetime = activeLens === 'chronicle-atlas';
  const effectiveScope = lockedLifetime ? 'lifetime' : timelineScope;
  const [yearMin, yearMax] = effectiveScope === 'lifetime' ? LIFETIME_RANGE : PANORAMIC_RANGE;
  const span = yearMax - yearMin;

  useEffect(() => {
    if (!isPlaying) return;
    const step = effectiveScope === 'lifetime' ? 0.25 : 0.7;
    const timer = window.setInterval(() => {
      const cur = atlasStore.getState().cursorYear;
      const next = cur + step;
      if (next >= yearMax) {
        atlasStore.setCursorYear(yearMax);
        atlasStore.setIsPlaying(false);
      } else {
        atlasStore.setCursorYear(next);
      }
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying, effectiveScope, yearMax]);

  function clientXToYear(clientX: number): number {
    const el = trackRef.current;
    if (!el) return cursorYear;
    const rect = el.getBoundingClientRect();
    const pad = 22;
    const usableW = Math.max(1, rect.width - pad * 2);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / usableW));
    return yearMin + ratio * span;
  }

  function onPointerDown(e: PointerEvent) {
    draggingRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    atlasStore.setIsPlaying(false);
    atlasStore.setCursorYear(clientXToYear(e.clientX));
  }

  function onPointerMove(e: PointerEvent) {
    if (!draggingRef.current) return;
    atlasStore.setCursorYear(clientXToYear(e.clientX));
  }

  function onPointerUp(e: PointerEvent) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }

  const clampedCursor = Math.max(yearMin, Math.min(yearMax, cursorYear));
  const pct = Math.max(0, Math.min(100, ((clampedCursor - yearMin) / span) * 100));
  const roundedYear = Math.round(clampedCursor);
  const placeName =
    dataset && index ? findPlaceAtYear(roundedYear, dataset.itinerary, index.places) : null;
  const ticks = effectiveScope === 'lifetime' ? LIFETIME_TICKS : PANORAMIC_TICKS;

  return (
    <footer class="atlas-timeline" aria-label="马克思思想史时间游标">
      <div class="tl-controls">
        <button
          type="button"
          class="tl-play-btn"
          aria-pressed={isPlaying ? 'true' : 'false'}
          aria-label={isPlaying ? '暂停历史播放' : '播放历史进程'}
          onClick={() => {
            if (!isPlaying && clampedCursor >= yearMax - 0.5) {
              atlasStore.setCursorYear(yearMin);
            }
            atlasStore.setIsPlaying(!isPlaying);
          }}
        >
          {isPlaying ? <Pause size={14} strokeWidth={1.8} /> : <Play size={14} strokeWidth={1.8} />}
        </button>

        {lockedLifetime ? (
          <span class="tl-scope-badge" title="西欧流亡地图严格锚定 1818–1883 马克思生平欧洲政区">
            1818–1883 政区
          </span>
        ) : (
          <button
            type="button"
            class="tl-scope-btn"
            title="切换马克思生平精控（1818–1883）与思想史百年全景（1770–2005）"
            onClick={() =>
              atlasStore.setTimelineScope(timelineScope === 'lifetime' ? 'panoramic' : 'lifetime')
            }
          >
            {timelineScope === 'lifetime' ? '1818–1883 生平' : '1770–2005 全景'}
          </button>
        )}
      </div>

      <div
        ref={trackRef}
        class="tl-track-wrap"
        role="slider"
        tabIndex={0}
        aria-label="拖动调节历史年份"
        aria-valuemin={yearMin}
        aria-valuemax={yearMax}
        aria-valuenow={roundedYear}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') atlasStore.setCursorYear(Math.max(yearMin, roundedYear - 1));
          if (e.key === 'ArrowRight') atlasStore.setCursorYear(Math.min(yearMax, roundedYear + 1));
        }}
      >
        {/* 当前年份微章 */}
        <div
          class="tl-readout-pill"
          style={{
            left: `clamp(52px, calc(22px + (100% - 44px) * ${pct / 100}), calc(100% - 58px))`,
          }}
        >
          {roundedYear}
          {placeName ? ` · ${placeName}` : ''}
        </div>

        {/* 细黄铜金属轨道 + 朱砂红光轨 */}
        <div class="tl-rail">
          {dataset?.eras.map((era) => {
            const leftPct = Math.max(0, Math.min(100, ((era.year_start - yearMin) / span) * 100));
            const rightPct = Math.max(0, Math.min(100, ((era.year_end - yearMin) / span) * 100));
            const widthPct = Math.max(0, rightPct - leftPct);
            return (
              <div
                key={era.id}
                class="tl-era-segment"
                title={`${era.name_zh} (${era.year_start}–${era.year_end})`}
                style={{
                  left: `${leftPct}%`,
                  width: `${widthPct}%`,
                }}
              />
            );
          })}
          <div class="tl-progress" style={{ width: `${pct}%` }} />
        </div>

        {/* 发光朱砂宝石游标圆点 */}
        <div
          class="tl-playhead-jewel"
          style={{ left: `calc(22px + (100% - 44px) * ${pct / 100})` }}
        />

        {/* 年份刻度与关键历史地标 */}
        {ticks.map((t) => {
          const tPct = ((t.year - yearMin) / span) * 100;
          const isReached = t.year <= roundedYear;
          return (
            <div
              key={t.year}
              class={`tl-tick${t.key ? ' is-key' : ''}${isReached ? ' is-reached' : ''}`}
              style={{ left: `calc(22px + (100% - 44px) * ${tPct / 100})` }}
            >
              <span class="tl-tick-dot" />
              <span class="tl-tick-year">{t.year}</span>
              {t.caption && <span class="tl-tick-cap">{t.caption}</span>}
            </div>
          );
        })}
      </div>
    </footer>
  );
}
