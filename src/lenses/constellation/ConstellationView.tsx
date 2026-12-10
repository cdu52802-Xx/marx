// Marx Atlas v3.5 · 专题 1「深夜天象仪 · 分层语义思想星图」
// 视觉体系：大英博物馆暗金天象仪（Obsidian Sky × Brushed Brass Astrolabe × Banana 3 马克思铜版肖像徽章）
// 首屏呈现马克思铜版核心徽章 + 5 大时代星团 + 15 颗四芒发光星标（零拥挤、高对比、点击即潜入）

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import 'd3-transition';
import { ArrowLeft, Compass, Layers, Minus, Plus, RotateCcw, Sparkles } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../../state/store.ts';
import {
  computeClusterFocusConstellation,
  computeFullAstrolabeLayout,
  computeMacroConstellation,
  ERA_CLUSTERS,
  type ConstellationNode,
} from './layout.ts';

// 暗空星图宝石亮色映射（确保在 #0B0E14 星空上具备 WCAG AA+ 亮度与视觉层次）
const NOCTURNE_CLUSTER_LUM: Record<string, string> = {
  'cluster-rhineland': '#e7828b',
  'cluster-paris-brussels': '#bfa8f2',
  'cluster-london-capital': '#89c2eb',
  'cluster-late-global': '#e8ba82',
  'cluster-successors': '#88d4a7',
};

const NOCTURNE_ENTITY_LUM: Record<string, string> = {
  person: '#d8c2ff',
  work: '#8cc7f0',
  letter: '#f0c088',
  concept: '#8de0af',
  event: '#f29e74',
  place: '#e4c993',
  claim: '#d8c2ff',
};

// 确定性背景星尘（不随机闪烁，营造真实深空景深）
const STARFIELD_DUST: ReadonlyArray<{ x: number; y: number; r: number; op: number }> = Array.from(
  { length: 78 },
  (_, i) => {
    const a = (i * 137.508 * Math.PI) / 180;
    const dist = 120 + ((i * 89) % 560);
    return {
      x: Math.round(Math.cos(a) * dist * 1.28),
      y: Math.round(Math.sin(a) * dist * 0.78),
      r: i % 7 === 0 ? 1.55 : i % 3 === 0 ? 1.05 : 0.7,
      op: i % 7 === 0 ? 0.42 : i % 3 === 0 ? 0.25 : 0.14,
    };
  },
);

// 天象仪外圈 72 道精密黄铜刻度线（每 5° 一刻，每 15° 长刻）
const ASTROLABE_TICKS = Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5;
  const rad = (deg * Math.PI) / 180;
  const isMajor = deg % 15 === 0;
  const rInner = isMajor ? 458 : 466;
  const rOuter = 476;
  return {
    deg,
    isMajor,
    x1: Math.cos(rad) * rInner,
    y1: Math.sin(rad) * rInner,
    x2: Math.cos(rad) * rOuter,
    y2: Math.sin(rad) * rOuter,
  };
});

// 12 道轻柔天球子午辐线
const ASTROLABE_SPOKES = Array.from({ length: 12 }, (_, i) => {
  const rad = (i * 30 * Math.PI) / 180;
  return {
    x1: Math.cos(rad) * 112,
    y1: Math.sin(rad) * 112,
    x2: Math.cos(rad) * 476,
    y2: Math.sin(rad) * 476,
  };
});

// 优雅四芒星矢量路径（核心亮白 + 柔和金芒）
function starGlyphPath(r: number): string {
  const inner = Math.max(1.8, r * 0.28);
  return `M 0 ${-r} Q ${inner} ${-inner} ${r} 0 Q ${inner} ${inner} 0 ${r} Q ${-inner} ${inner} ${-r} 0 Q ${-inner} ${-inner} 0 ${-r} Z`;
}

// 优雅弯曲光轨贝塞尔曲线
function curvedEdgePath(x1: number, y1: number, x2: number, y2: number, bend = 0.14): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export function ConstellationView() {
  const {
    dataset,
    cursorYear,
    constellationMode,
    focusedClusterId,
    constellationFilters,
    dossierStack,
    focusRequest,
  } = useAtlasStore();

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [zoomK, setZoomK] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    kicker: string;
    title: string;
    sub: string;
  } | null>(null);

  const selectedId = dossierStack[dossierStack.length - 1]?.id ?? null;
  const marxMedallionSrc = `${import.meta.env.BASE_URL}assets/marx-medallion-dark.webp`;

  const layout = useMemo(() => {
    if (!dataset) return null;
    if (constellationMode === 'full') {
      return computeFullAstrolabeLayout(dataset, constellationFilters);
    }
    if (focusedClusterId) {
      return computeClusterFocusConstellation(dataset, focusedClusterId);
    }
    return computeMacroConstellation(dataset);
  }, [dataset, constellationMode, focusedClusterId, constellationFilters]);

  // 高亮 1-hop 邻域
  const activeNeighborIds = useMemo(() => {
    const focus = hoveredId ?? selectedId;
    if (!focus || !layout) return null;
    const set = new Set<string>([focus]);
    for (const e of layout.edges) {
      if (e.source === focus || e.target === focus) {
        set.add(e.source);
        set.add(e.target);
      }
    }
    return set;
  }, [hoveredId, selectedId, layout]);

  // 居中适配函数（显式像素 extent，避免 Chrome SVGLength 报错）
  function fitCanvas(animate = false) {
    const svgEl = svgRef.current;
    const stageEl = stageRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !stageEl || !zb || !layout) return;

    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(400, rect.width);
    const h = Math.max(320, rect.height);
    zb.extent([
      [0, 0],
      [w, h],
    ]);

    const spanX = constellationMode === 'full' ? 1160 : focusedClusterId ? 1060 : 1200;
    const spanY = constellationMode === 'full' ? 1060 : focusedClusterId ? 780 : 750;
    const k = Math.min(1.04, Math.max(0.54, Math.min(w / spanX, (h - 115) / spanY)));
    const centerYOffset = constellationMode === 'clusters' && !focusedClusterId ? 14 : 8;
    const transform = zoomIdentity.translate(w / 2, h / 2 + centerYOffset).scale(k);

    const sel = select(svgEl);
    if (animate) {
      sel.transition().duration(480).call(zb.transform, transform);
    } else {
      sel.call(zb.transform, transform);
    }
  }

  // 初始化 d3-zoom
  useEffect(() => {
    const svgEl = svgRef.current;
    const stageEl = stageRef.current;
    if (!svgEl || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(400, rect.width);
    const h = Math.max(320, rect.height);

    const zb = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [w, h],
      ])
      .scaleExtent([0.45, 3.2])
      .on('zoom', (event) => {
        const g = svgEl.querySelector<SVGGElement>('g.const-zoom-root');
        if (g) g.setAttribute('transform', event.transform.toString());
        setZoomK(event.transform.k);
      });

    zoomRef.current = zb;
    select(svgEl).call(zb);

    const ro = new ResizeObserver(() => {
      const r = stageEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        zb.extent([
          [0, 0],
          [r.width, r.height],
        ]);
      }
    });
    ro.observe(stageEl);

    return () => {
      ro.disconnect();
      select(svgEl).on('.zoom', null);
    };
  }, []);

  useEffect(() => {
    if (!layout) return;
    const raf = window.requestAnimationFrame(() => fitCanvas(Boolean(focusedClusterId)));
    return () => window.cancelAnimationFrame(raf);
  }, [constellationMode, focusedClusterId, Boolean(layout)]);

  useEffect(() => {
    if (!focusRequest || !layout) return;
    const node = layout.nodeMap.get(focusRequest.entityId);
    const svgEl = svgRef.current;
    const stageEl = stageRef.current;
    const zb = zoomRef.current;
    if (!node || !svgEl || !stageEl || !zb) return;
    const r = stageEl.getBoundingClientRect();
    const t = zoomIdentity
      .translate(r.width / 2 - node.x * 1.15, r.height / 2 - node.y * 1.15)
      .scale(1.15);
    select(svgEl).transition().duration(500).call(zb.transform, t);
  }, [focusRequest, layout]);

  if (!dataset || !layout) return null;

  function handleNodeClick(n: ConstellationNode) {
    if (n.entityType === 'cluster') {
      if (focusedClusterId === n.id) {
        atlasStore.setFocusedCluster(null);
      } else {
        atlasStore.setFocusedCluster(n.id);
      }
      return;
    }
    atlasStore.openDossier({ kind: n.entityType, id: n.id });
  }

  function nudgeZoom(factor: number) {
    const svgEl = svgRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !zb) return;
    select(svgEl).transition().duration(220).call(zb.scaleBy, factor);
  }

  return (
    <section
      ref={stageRef}
      class="lens-stage"
      data-lens="constellation"
      aria-label="马克思深夜天象仪分层语义思想星图"
    >
      {/* 顶部磨砂黑曜石玻璃控制条 */}
      <div class="canvas-toolbar">
        <div class="toolbar-group" role="group" aria-label="星图模式切换">
          <button
            type="button"
            class="filter-pill"
            aria-pressed={constellationMode === 'clusters' ? 'true' : 'false'}
            onClick={() => atlasStore.setConstellationMode('clusters')}
          >
            <Sparkles size={12} strokeWidth={1.7} />
            <span>分时代星团（推荐）</span>
          </button>
          <button
            type="button"
            class="filter-pill"
            aria-pressed={constellationMode === 'full' ? 'true' : 'false'}
            onClick={() => atlasStore.setConstellationMode('full')}
          >
            <Layers size={12} strokeWidth={1.7} />
            <span>全图星盘</span>
          </button>
        </div>

        {/* 潜入模式面包屑 */}
        {constellationMode === 'clusters' && focusedClusterId && layout.activeCluster && (
          <div class="toolbar-group">
            <button
              type="button"
              class="dossier-back-btn"
              onClick={() => atlasStore.setFocusedCluster(null)}
            >
              <ArrowLeft size={12} />
              <span>返回 5 大时代总览</span>
            </button>
            <span
              style={{
                padding: '0 10px',
                fontFamily: 'var(--font-display)',
                fontSize: '14px',
                fontWeight: 600,
                color: NOCTURNE_CLUSTER_LUM[layout.activeCluster.id] ?? '#e8cf9d',
              }}
            >
              {layout.activeCluster.roman} · {layout.activeCluster.title_zh} (
              {layout.activeCluster.years})
            </span>
          </div>
        )}

        {/* 宏观星团快捷芯片 */}
        {constellationMode === 'clusters' && !focusedClusterId && (
          <div class="toolbar-group">
            {ERA_CLUSTERS.map((cl) => (
              <button
                key={cl.id}
                type="button"
                class="filter-pill"
                onClick={() => atlasStore.setFocusedCluster(cl.id)}
              >
                <span
                  class="filter-dot"
                  style={{ background: NOCTURNE_CLUSTER_LUM[cl.id] ?? '#c9a96e' }}
                />
                <span>
                  {cl.roman} · {cl.years}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* 全图星盘过滤器 */}
        {constellationMode === 'full' && (
          <div class="toolbar-group">
            {(
              [
                ['persons', '人物', NOCTURNE_ENTITY_LUM.person],
                ['works', '著作', NOCTURNE_ENTITY_LUM.work],
                ['letters', '书信', NOCTURNE_ENTITY_LUM.letter],
                ['concepts', '概念', NOCTURNE_ENTITY_LUM.concept],
                ['events', '大事', NOCTURNE_ENTITY_LUM.event],
                ['showSuccessors', '含百年后来者', '#bfa8f2'],
              ] as const
            ).map(([key, label, col]) => (
              <button
                key={key}
                type="button"
                class="filter-pill"
                aria-pressed={constellationFilters[key] ? 'true' : 'false'}
                onClick={() => atlasStore.toggleConstellationFilter(key)}
              >
                <span class="filter-dot" style={{ background: col }} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 主星图 SVG（全量 Preact kebab-case 原生属性） */}
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ display: 'block', cursor: 'grab', userSelect: 'none' }}
        onClick={(e) => {
          if (e.target === svgRef.current && hoveredId) setHoveredId(null);
        }}
      >
        <defs>
          {/* 马克思核心朱砂红 × 古铜金双层日冕 */}
          <radialGradient id="marx-nocturne-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#e55a5e" stop-opacity="0.46" />
            <stop offset="46%" stop-color="#b52b32" stop-opacity="0.22" />
            <stop offset="76%" stop-color="#c9a96e" stop-opacity="0.06" />
            <stop offset="100%" stop-color="#0b0e14" stop-opacity="0" />
          </radialGradient>

          {/* 节点暖金星芒外晕 */}
          <radialGradient id="star-corona-gold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff5d6" stop-opacity="0.82" />
            <stop offset="38%" stop-color="#e4c283" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#e4c283" stop-opacity="0" />
          </radialGradient>

          {/* 马克思铜版肖像圆形裁切 */}
          <clipPath id="marx-medallion-clip">
            <circle cx="0" cy="0" r="49" />
          </clipPath>

          {/* 黄铜星环渐变 */}
          <linearGradient id="brass-bezel-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f2ddb0" />
            <stop offset="50%" stop-color="#b99453" />
            <stop offset="100%" stop-color="#e6cb95" />
          </linearGradient>
        </defs>

        <g class="const-zoom-root">
          {/* Layer 0 · 深空微星尘 */}
          <g class="const-starfield" pointer-events="none">
            {STARFIELD_DUST.map((st, idx) => (
              <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#f2e6ce" fill-opacity={st.op} />
            ))}
          </g>

          {/* Layer 1 · 博物馆精密黄铜天象仪刻度盘与子午环 */}
          <g class="const-astrolabe-dial" pointer-events="none">
            {/* 12 道极细子午辐线 */}
            {ASTROLABE_SPOKES.map((sp, idx) => (
              <line
                key={idx}
                x1={sp.x1}
                y1={sp.y1 + 12}
                x2={sp.x2}
                y2={sp.y2 + 12}
                stroke="#c9a96e"
                stroke-width="0.65"
                stroke-opacity="0.09"
              />
            ))}

            {/* 精密同心黄铜星环 */}
            <circle
              cx="0"
              cy="12"
              r="142"
              fill="none"
              stroke="#c9a96e"
              stroke-width="0.85"
              stroke-opacity="0.22"
            />
            <circle
              cx="0"
              cy="12"
              r="254"
              fill="none"
              stroke="#c9a96e"
              stroke-width="0.75"
              stroke-dasharray="3 6"
              stroke-opacity="0.18"
            />
            <circle
              cx="0"
              cy="12"
              r="376"
              fill="none"
              stroke="#c9a96e"
              stroke-width="0.9"
              stroke-opacity="0.18"
            />
            <circle
              cx="0"
              cy="12"
              r="458"
              fill="none"
              stroke="#c9a96e"
              stroke-width="0.85"
              stroke-opacity="0.22"
            />
            <circle
              cx="0"
              cy="12"
              r="476"
              fill="none"
              stroke="#c9a96e"
              stroke-width="1.15"
              stroke-opacity="0.26"
            />

            {/* 72 道天球黄铜度盘刻度 */}
            {ASTROLABE_TICKS.map((tk) => (
              <line
                key={tk.deg}
                x1={tk.x1}
                y1={tk.y1 + 12}
                x2={tk.x2}
                y2={tk.y2 + 12}
                stroke="#d6b87d"
                stroke-width={tk.isMajor ? 1.15 : 0.7}
                stroke-opacity={tk.isMajor ? 0.36 : 0.19}
              />
            ))}

            {/* 宏观模式：五大时代星团引力星云晕圈 */}
            {constellationMode === 'clusters' && !focusedClusterId && (
              <>
                <circle
                  cx="0"
                  cy="12"
                  r="134"
                  fill="url(#marx-nocturne-corona)"
                  pointer-events="none"
                />
                {ERA_CLUSTERS.map((cl) => {
                  const lum = NOCTURNE_CLUSTER_LUM[cl.id] ?? '#c9a96e';
                  return (
                    <circle
                      key={`halo-${cl.id}`}
                      cx={cl.x}
                      cy={cl.y}
                      r={cl.orbitR}
                      fill={lum}
                      fill-opacity="0.045"
                      stroke={lum}
                      stroke-opacity="0.24"
                      stroke-dasharray="3 6"
                      stroke-width="1"
                      pointer-events="none"
                    />
                  );
                })}
              </>
            )}
          </g>

          {/* Layer 2 · 红金曲线星轨连线 */}
          <g class="const-edges" pointer-events="none">
            {layout.edges.map((e, idx) => {
              const s = layout.nodeMap.get(e.source);
              const t = layout.nodeMap.get(e.target);
              if (!s || !t) return null;
              const isHighlighted =
                !activeNeighborIds || (activeNeighborIds.has(s.id) && activeNeighborIds.has(t.id));
              const isOrbit = e.type === 'era_orbit';
              const isAnchorLink = e.type === 'cluster_anchor';
              const bend = isOrbit ? (idx % 2 === 0 ? 0.13 : -0.13) : 0;
              const pathD = isOrbit ? curvedEdgePath(s.x, s.y, t.x, t.y, bend) : null;

              const strokeCol = isOrbit ? '#d96b68' : isAnchorLink ? '#dfc38d' : '#98adc4';

              if (pathD) {
                return (
                  <g key={e.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#d4424e"
                      stroke-width="4.5"
                      stroke-opacity={!isHighlighted ? 0.03 : 0.14}
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={strokeCol}
                      stroke-width="1.4"
                      stroke-opacity={!isHighlighted ? 0.1 : 0.68}
                    />
                  </g>
                );
              }

              return (
                <line
                  key={e.id}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={strokeCol}
                  stroke-width={
                    isAnchorLink ? 1.15 : isHighlighted && activeNeighborIds ? 1.35 : 0.8
                  }
                  stroke-dasharray={e.dashed ? '3 4' : undefined}
                  stroke-opacity={
                    !isHighlighted ? 0.08 : isAnchorLink ? 0.48 : activeNeighborIds ? 0.68 : 0.24
                  }
                />
              );
            })}
          </g>

          {/* Layer 3 · 节点层（马克思铜版肖像徽章 + 时代黄铜星盘 + 四芒发光星标） */}
          <g class="const-nodes">
            {layout.nodes.map((n) => {
              const dimmedByTime =
                n.entityType !== 'cluster' &&
                n.id !== 'person-marx' &&
                n.clusterId !== 'cluster-successors' &&
                n.year > cursorYear &&
                !focusedClusterId;
              const dimmedByHover = Boolean(activeNeighborIds && !activeNeighborIds.has(n.id));
              const isSelected = selectedId === n.id;
              const isMarxCore = n.tier === 'core' && n.id === 'person-marx';
              const opacity = dimmedByHover ? 0.2 : dimmedByTime ? 0.34 : 1;

              const lumColor =
                n.entityType === 'cluster'
                  ? (NOCTURNE_CLUSTER_LUM[n.id] ?? '#e6c88c')
                  : (NOCTURNE_ENTITY_LUM[n.entityType] ?? '#e6c88c');

              const visualRadius = isMarxCore ? 52 : n.radius;
              const fontSize = isMarxCore
                ? 18
                : n.tier === 'cluster'
                  ? 14
                  : n.tier === 'anchor'
                    ? 13
                    : 11.5;

              const labelYOffset = isMarxCore
                ? visualRadius + 24
                : n.tier === 'cluster'
                  ? n.radius + 20
                  : n.radius + 17;

              return (
                <g
                  key={n.id}
                  class="const-node"
                  data-entity-id={n.id}
                  data-entity-type={n.entityType}
                  transform={`translate(${n.x}, ${n.y})`}
                  opacity={opacity}
                  style={{ cursor: 'pointer', transition: 'opacity 180ms ease' }}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleNodeClick(n);
                  }}
                  onMouseEnter={(ev) => {
                    setHoveredId(n.id);
                    const stageRect = stageRef.current?.getBoundingClientRect();
                    if (stageRect) {
                      setTooltip({
                        x: ev.clientX - stageRect.left + 14,
                        y: ev.clientY - stageRect.top - 12,
                        kicker:
                          n.entityType === 'cluster'
                            ? '时代星团 · 点击潜入细览'
                            : `${n.year < 0 ? `前${Math.abs(n.year)}` : n.year}`,
                        title: n.label,
                        sub: n.subLabel,
                      });
                    }
                  }}
                  onMouseMove={(ev) => {
                    const stageRect = stageRef.current?.getBoundingClientRect();
                    if (stageRect) {
                      setTooltip((prev) =>
                        prev
                          ? {
                              ...prev,
                              x: Math.min(stageRect.width - 290, ev.clientX - stageRect.left + 14),
                              y: Math.max(12, ev.clientY - stageRect.top - 12),
                            }
                          : null,
                      );
                    }
                  }}
                  onMouseLeave={() => {
                    setHoveredId(null);
                    setTooltip(null);
                  }}
                >
                  {/* 透明点击扩大热区 */}
                  <circle r={Math.max(20, visualRadius + 8)} fill="transparent" />

                  {isMarxCore ? (
                    <>
                      {/* 马克思定制 Banana 3 铜版雕刻肖像圆形徽章 */}
                      <circle
                        r={visualRadius + 10}
                        fill="none"
                        stroke="#d4424e"
                        stroke-width="1.2"
                        stroke-opacity="0.52"
                        stroke-dasharray="2 4"
                        pointer-events="none"
                      />
                      <circle
                        r={visualRadius + 3}
                        fill="#14110e"
                        stroke="url(#brass-bezel-grad)"
                        stroke-width="2.6"
                        pointer-events="none"
                      />
                      <image
                        href={marxMedallionSrc}
                        x={-52}
                        y={-52}
                        width={104}
                        height={104}
                        clip-path="url(#marx-medallion-clip)"
                        preserveAspectRatio="xMidYMid slice"
                        pointer-events="none"
                      />
                      <circle
                        r={49}
                        fill="none"
                        stroke="#f1d7a2"
                        stroke-width="1.2"
                        stroke-opacity="0.72"
                        pointer-events="none"
                      />
                    </>
                  ) : n.entityType === 'cluster' ? (
                    <>
                      {/* 时代星团暗金黄铜罗盘核心 */}
                      <circle
                        r={n.radius + 6}
                        fill="none"
                        stroke={lumColor}
                        stroke-width={isSelected ? 2 : 1.1}
                        stroke-opacity={isSelected ? 0.92 : 0.45}
                        stroke-dasharray="3 3"
                        pointer-events="none"
                      />
                      <circle
                        r={n.radius}
                        fill="#121824"
                        stroke={lumColor}
                        stroke-width="2.2"
                        pointer-events="none"
                      />
                      <circle
                        r={n.radius - 4}
                        fill="none"
                        stroke="#e9d2a2"
                        stroke-width="0.7"
                        stroke-opacity="0.35"
                        pointer-events="none"
                      />
                      <text
                        text-anchor="middle"
                        dy="0.35em"
                        fill={lumColor}
                        font-family="var(--font-display)"
                        font-size="14"
                        font-weight="700"
                        pointer-events="none"
                      >
                        {n.label.split(' · ')[0]}
                      </text>
                    </>
                  ) : (
                    <>
                      {/* 锚点与细节实体：双层发光四芒星 */}
                      <circle
                        r={n.radius * 2.15}
                        fill="url(#star-corona-gold)"
                        fill-opacity={isSelected ? 0.95 : 0.62}
                        pointer-events="none"
                      />
                      {isSelected && (
                        <circle
                          r={n.radius + 7}
                          fill="none"
                          stroke="#f4d799"
                          stroke-width="1.6"
                          stroke-opacity="0.9"
                          pointer-events="none"
                        />
                      )}
                      <path
                        d={starGlyphPath(n.radius + 2.5)}
                        fill={lumColor}
                        stroke="#fff8e8"
                        stroke-width="0.8"
                        pointer-events="none"
                      />
                      <circle
                        r={Math.max(2.6, n.radius * 0.38)}
                        fill="#fffaf0"
                        pointer-events="none"
                      />
                    </>
                  )}

                  {/* 超高对比暖骨白文字标签（深空描边兜底，绝不与星盘冲突） */}
                  <text
                    y={labelYOffset}
                    text-anchor="middle"
                    font-family={
                      isMarxCore || n.tier === 'cluster'
                        ? 'var(--font-display)'
                        : 'var(--font-serif)'
                    }
                    font-size={fontSize}
                    font-weight={n.tier === 'detail' ? 500 : 700}
                    letter-spacing={isMarxCore ? '0.08em' : '0.02em'}
                    fill={n.entityType === 'cluster' ? lumColor : '#f5efe3'}
                    stroke="#0a0e16"
                    stroke-width="4.5"
                    stroke-linejoin="round"
                    paint-order="stroke"
                    pointer-events="none"
                  >
                    {n.label}
                  </text>

                  {/* 马克思拉丁副标题 */}
                  {isMarxCore && (
                    <text
                      y={labelYOffset + 17}
                      text-anchor="middle"
                      font-family="var(--font-display)"
                      font-style="italic"
                      font-size="12"
                      letter-spacing="0.05em"
                      fill="#c9a96e"
                      stroke="#0a0e16"
                      stroke-width="3.5"
                      stroke-linejoin="round"
                      paint-order="stroke"
                      pointer-events="none"
                    >
                      Karl Marx (1818–1883)
                    </text>
                  )}

                  {/* 宏观星团年代副标题 */}
                  {n.entityType === 'cluster' && (
                    <text
                      y={labelYOffset + 15}
                      text-anchor="middle"
                      font-family="var(--font-mono)"
                      font-size="10.5"
                      fill="#b8c0ce"
                      stroke="#0a0e16"
                      stroke-width="3.5"
                      stroke-linejoin="round"
                      paint-order="stroke"
                      pointer-events="none"
                    >
                      {n.subLabel.split(' · ')[0]}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* 左下角磨砂玻璃缩放控件 */}
      <div class="canvas-zoom-box" aria-label="画布缩放控制">
        <button
          type="button"
          class="canvas-zoom-btn"
          aria-label="放大"
          onClick={() => nudgeZoom(1.25)}
        >
          <Plus size={14} />
        </button>
        <span class="canvas-zoom-val">{Math.round(zoomK * 100)}%</span>
        <button
          type="button"
          class="canvas-zoom-btn"
          aria-label="缩小"
          onClick={() => nudgeZoom(0.8)}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          class="canvas-zoom-btn"
          aria-label="重置视图"
          onClick={() => fitCanvas(true)}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* 底部 3 张暗金玻璃策展精读路线卡 */}
      {constellationMode === 'clusters' && !focusedClusterId && (
        <div class="const-paths-dock" aria-label="策展精读路线">
          <div class="const-paths-cards">
            {dataset.learning_paths.map((lp) => (
              <button
                key={lp.id}
                type="button"
                class="const-path-card"
                onClick={() => atlasStore.startLearningPath(lp.id)}
              >
                <div class="const-path-meta">
                  <span style={{ color: '#e6c589', fontWeight: 600 }}>
                    <Compass size={11} style={{ verticalAlign: '-1.5px', marginRight: '5px' }} />
                    {lp.audience_tag}
                  </span>
                  <span>{lp.duration_label}</span>
                </div>
                <div class="const-path-title">{lp.title_zh}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 悬浮 Tooltip */}
      {tooltip && (
        <div class="canvas-tooltip" style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}>
          <div class="canvas-tooltip-kicker">{tooltip.kicker}</div>
          <div class="canvas-tooltip-title">{tooltip.title}</div>
          <div class="canvas-tooltip-sub">{tooltip.sub}</div>
        </div>
      )}
    </section>
  );
}
