// Marx Atlas v3.5 · 专题 3 可选视图「45° 论战谱系海报」（融合 Deniz Cem Önduygu 视觉与交互精髓）
// 核心视觉与交互升级：
// 1. 严格单轴 45° 合龙：人物圆徽（含马克思铜版肖像章）与所有论断圆点共处同一 Δx = Δy 主轴，人物间距严格为 3×步长
// 2. 高辨识学科彩色珠链（直径 9px）+ 左侧仅放等宽 4 位年份（彻底消除锯齿边界）+ 中文行首全角引号光学悬挂
// 3. 节点驱动聚光交互（彻底解决全景弧海误吸）：悬停论断即亮起对应左下绿弧/右上红弧并淡隐无关项；
//    单击论断立刻触发「45° 聚焦折叠」（仅保留关联人物与论断重新收紧排列），聚焦态下孤立弧线可精准点击查原典
// 4. 极简无框微胶囊浮窗：左侧竖排圆形工具键（含暗/明画布切换）+ 左下无框交互图例筛选胶囊（图例即过滤器）

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import 'd3-transition';
import { BookOpen, GitBranch, Maximize2, Minus, Moon, Plus, Sun, X } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../../state/store.ts';
import {
  CLAIM_CATEGORY_LABELS,
  RELATION_TYPE_LABELS,
  type AtlasRelation,
  type Claim,
  type ClaimCategory,
  type Person,
} from '../../types/atlas.ts';

interface PositionedClaim extends Claim {
  x: number;
  y: number;
}

interface ClaimSection {
  person: Person;
  x: number;
  y: number;
  claims: PositionedClaim[];
}

// 严格整数倍 45° 步长节奏（对齐原站 Deniz Cem Önduygu 的视觉律动）
const OBS_STEP = 26;
const SECTION_PRE_GAP = OBS_STEP * 1.5; // 人物圆徽居中落于段间中点（精确 Δx = Δy）
const SECTION_POST_GAP = OBS_STEP * 1.5;

// 八大学科宝石色板（复刻原站彩色珠链，一眼锁定 45° 主轴与理论谱系）
const CATEGORY_COLORS: Record<ClaimCategory, string> = {
  me: '#4338ca', // 哲学本体 · 靛蓝
  ep: '#9333ea', // 方法认识 · 紫晶
  et: '#d97706', // 人的解放 · 琥珀
  po: '#dc2626', // 政治国家 · 朱红
  ec: '#b52b32', // 政治经济 · 威尼斯深红
  hi: '#0284c7', // 唯物史观 · 天蓝
  re: '#0d9488', // 意识形态 · 青碧
  mp: '#7c5332', // 实践哲学 · 古铜
};

function claimDotColor(c: Claim): string {
  const first = c.cats[0];
  return first ? (CATEGORY_COLORS[first] ?? '#5b3a8c') : '#5b3a8c';
}

function layoutClaimChain(
  persons: Person[],
  claims: Claim[],
): {
  sections: ClaimSection[];
  claimCoords: Map<string, PositionedClaim>;
  width: number;
  height: number;
} {
  const byAuthor = new Map<string, Claim[]>();
  for (const c of claims) {
    if (!byAuthor.has(c.author_id)) byAuthor.set(c.author_id, []);
    byAuthor.get(c.author_id)!.push(c);
  }

  const sortedPersons = persons
    .filter((p) => (byAuthor.get(p.id)?.length ?? 0) > 0)
    .sort((a, b) => a.birth_year - b.birth_year);

  const sections: ClaimSection[] = [];
  const claimCoords = new Map<string, PositionedClaim>();

  let pos = 160;

  for (let sIdx = 0; sIdx < sortedPersons.length; sIdx++) {
    const p = sortedPersons[sIdx];
    const pClaims = [...(byAuthor.get(p.id) ?? [])].sort((a, b) => a.year - b.year);
    if (sIdx > 0) {
      pos += SECTION_PRE_GAP;
    }

    // 人物圆徽中心严格落在同一条 45° 主轴 (pos, pos) 上，零水平左偏！
    const section: ClaimSection = {
      person: p,
      x: pos,
      y: pos,
      claims: [],
    };
    pos += SECTION_POST_GAP;

    for (const c of pClaims) {
      const pc: PositionedClaim = { ...c, x: pos, y: pos };
      section.claims.push(pc);
      claimCoords.set(c.id, pc);
      pos += OBS_STEP;
    }
    sections.push(section);
  }

  return {
    sections,
    claimCoords,
    width: Math.max(1500, pos + 720),
    height: Math.max(1100, pos + 280),
  };
}

function arcColor(type: string, darkMode: boolean): string {
  if (type === 'agreement_with') return darkMode ? '#4cd97b' : '#2d8a4e';
  if (type === 'disagreement_with') return darkMode ? '#f05a65' : '#c9343e';
  return darkMode ? '#c9a96e' : '#8b7b63';
}

function debateArcPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  type: 'agreement_with' | 'disagreement_with' | 'extends',
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return '';
  if (type === 'extends') {
    // 内部演进：紧贴主轴右上侧的轻盈短弧，避免破坏绿/红双半平面秩序
    const r = dist * 0.62;
    const forward = dx + dy >= 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 0 ${forward ? 1 : 0} ${x2} ${y2}`;
  }
  // 经典 180° 标准半圆弧：同意绿严格落在左下、反驳红严格落在右上
  const r = dist / 2;
  const forwardDownRight = dx + dy >= 0;
  const sweep = type === 'agreement_with' ? (forwardDownRight ? 0 : 1) : forwardDownRight ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2}`;
}

export function DebatesPosterCanvas() {
  const { dataset, index, cursorYear, dossierStack, focusRequest } = useAtlasStore();
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [zoomK, setZoomK] = useState(1);
  const [darkCanvas, setDarkCanvas] = useState(false);
  const [relFilters, setRelFilters] = useState({
    agreement_with: true,
    disagreement_with: true,
    extends: true,
  });
  const [activeCat, setActiveCat] = useState<ClaimCategory | 'all'>('all');
  const [focusClaimId, setFocusClaimId] = useState<string | null>(null);
  const [hoveredArcId, setHoveredArcId] = useState<string | null>(null);
  const [hoveredClaimId, setHoveredClaimId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    kicker: string;
    title: string;
    sub: string;
  } | null>(null);

  const selectedId = dossierStack[dossierStack.length - 1]?.id ?? null;
  const marxPortraitSrc = `${import.meta.env.BASE_URL}assets/${darkCanvas ? 'marx-medallion-dark.webp' : 'marx-engraving-light.webp'}`;

  const { sections, claimCoords, visibleArcs, width, height } = useMemo(() => {
    if (!dataset) {
      return {
        sections: [] as ClaimSection[],
        claimCoords: new Map<string, PositionedClaim>(),
        visibleArcs: [] as AtlasRelation[],
        width: 1500,
        height: 1100,
      };
    }

    const allArcs = dataset.relations.filter(
      (r) =>
        (r.type === 'agreement_with' && relFilters.agreement_with) ||
        (r.type === 'disagreement_with' && relFilters.disagreement_with) ||
        (r.type === 'extends' && relFilters.extends),
    );

    let activeClaims =
      activeCat === 'all'
        ? dataset.claims
        : dataset.claims.filter((c) => c.cats.includes(activeCat));

    // Deniz 标志性交互：点击任意论断，立刻折叠 45° 主轴仅留关联人物与论断！
    if (focusClaimId) {
      const focusIds = new Set<string>([focusClaimId]);
      for (const r of allArcs) {
        if (r.source === focusClaimId || r.target === focusClaimId) {
          focusIds.add(r.source);
          focusIds.add(r.target);
        }
      }
      activeClaims = dataset.claims.filter((c) => focusIds.has(c.id));
    }

    const laid = layoutClaimChain(dataset.persons, activeClaims);
    const arcs = allArcs.filter((r) => {
      if (!laid.claimCoords.has(r.source) || !laid.claimCoords.has(r.target)) return false;
      // 聚焦折叠态下，只绘制直接连向焦点的清晰弧线，消除无关交叉噪点
      if (focusClaimId) {
        return r.source === focusClaimId || r.target === focusClaimId;
      }
      return true;
    });

    return { ...laid, visibleArcs: arcs };
  }, [dataset, relFilters, activeCat, focusClaimId]);

  const focusedClaim = useMemo(
    () => (focusClaimId && index ? (index.claims.get(focusClaimId) ?? null) : null),
    [focusClaimId, index],
  );

  // 主 SVG 渲染（仅当数据结构或明暗模式变化时重建）
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || sections.length === 0) return;

    const svg = select(svgEl);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    defs
      .append('clipPath')
      .attr('id', 'poster-marx-clip')
      .append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 13.5);

    const zoomLayer = svg.append('g').attr('class', 'debates-zoom-layer');

    // Layer 1 · 半圆弧海（严格左绿右红，从两侧夹出笔直 45° 中轴）
    const arcLayer = zoomLayer.append('g').attr('class', 'debates-arc-layer');
    arcLayer
      .selectAll<SVGPathElement, AtlasRelation>('path.debate-arc')
      .data(visibleArcs, (r) => r.id)
      .join('path')
      .attr('class', 'debate-arc')
      .attr('data-rel-id', (r) => r.id)
      .attr('d', (r) => {
        const s = claimCoords.get(r.source)!;
        const t = claimCoords.get(r.target)!;
        return debateArcPath(
          s.x,
          s.y,
          t.x,
          t.y,
          r.type as 'agreement_with' | 'disagreement_with' | 'extends',
        );
      })
      .attr('fill', 'none')
      .attr('stroke', (r) => arcColor(r.type, darkCanvas))
      .attr('stroke-width', (r) => (r.type === 'extends' ? 1 : focusClaimId ? 1.85 : 1.3))
      .attr('stroke-dasharray', (r) => (r.type === 'extends' ? '4 3' : null))
      .attr('opacity', focusClaimId ? 0.78 : darkCanvas ? 0.42 : 0.46)
      .style('pointer-events', 'none');

    // 关键 UX 借鉴：仅在「论断聚焦折叠态」（画面只有 2~8 条无遮挡弧线）才开放孤立弧线的直接悬停与点击
    // 全景态一律通过悬停/点击论断圆点与文字驱动高亮，100% 根绝中空误吸邻近弧线的顽疾！
    if (focusClaimId) {
      const hitLayer = zoomLayer.append('g').attr('class', 'debates-arc-hit');
      hitLayer
        .selectAll<SVGPathElement, AtlasRelation>('path.debate-arc-hit')
        .data(visibleArcs, (r) => r.id)
        .join('path')
        .attr('d', (r) => {
          const s = claimCoords.get(r.source)!;
          const t = claimCoords.get(r.target)!;
          return debateArcPath(
            s.x,
            s.y,
            t.x,
            t.y,
            r.type as 'agreement_with' | 'disagreement_with' | 'extends',
          );
        })
        .attr('fill', 'none')
        .attr('stroke', 'transparent')
        .attr('stroke-width', 14)
        .attr('vector-effect', 'non-scaling-stroke')
        .style('pointer-events', 'stroke')
        .style('cursor', 'pointer')
        .on('mousemove', (event: MouseEvent, rel) => {
          setHoveredArcId(rel.id);
          const rect = stageRef.current?.getBoundingClientRect();
          if (!rect || !index) return;
          const sClaim = index.claims.get(rel.source);
          const tClaim = index.claims.get(rel.target);
          const sAuth = sClaim ? index.persons.get(sClaim.author_id)?.name_zh : '';
          const tAuth = tClaim ? index.persons.get(tClaim.author_id)?.name_zh : '';
          setTooltip({
            x: Math.min(rect.width - 290, event.clientX - rect.left + 14),
            y: Math.min(rect.height - 96, event.clientY - rect.top + 14),
            kicker: `§ ${RELATION_TYPE_LABELS[rel.type]} · 点击查原典考据`,
            title: `${sAuth} → ${tAuth}`,
            sub: rel.note ?? `${sClaim?.name_zh ?? ''} / ${tClaim?.name_zh ?? ''}`,
          });
        })
        .on('mouseleave', () => {
          setHoveredArcId(null);
          setTooltip(null);
        })
        .on('click', (event: MouseEvent, rel) => {
          event.stopPropagation();
          atlasStore.openDossier({ kind: 'relation', id: rel.id });
        });
    }

    // Layer 2 · 严格共线 45° 人物圆徽（圆心正踩主轴 (0, 0)，零左偏！）
    const inkPrimary = darkCanvas ? '#f4efe6' : '#141210';
    const inkMuted = darkCanvas ? '#9aa4b4' : '#7a7266';
    const yearMuted = darkCanvas ? '#7f8a9a' : '#9b9182';
    const surfaceBg = darkCanvas ? '#0b0e14' : '#faf7f0';

    const secG = zoomLayer
      .selectAll<SVGGElement, ClaimSection>('g.debate-section')
      .data(sections, (s) => s.person.id)
      .join('g')
      .attr('class', 'debate-section')
      .attr('data-person-id', (s) => s.person.id)
      .attr('transform', (s) => `translate(${s.x}, ${s.y})`);

    secG.each(function (s) {
      const g = select(this);
      const isMarx = s.person.id === 'person-marx';

      if (isMarx) {
        g.append('circle')
          .attr('cx', 0)
          .attr('cy', 0)
          .attr('r', 15)
          .attr('fill', surfaceBg)
          .attr('stroke', darkCanvas ? '#c9a96e' : '#b52b32')
          .attr('stroke-width', 2)
          .style('cursor', 'pointer')
          .on('click', (e: MouseEvent) => {
            e.stopPropagation();
            atlasStore.openDossier({ kind: 'person', id: s.person.id });
          });

        g.append('image')
          .attr('href', marxPortraitSrc)
          .attr('x', -14.5)
          .attr('y', -14.5)
          .attr('width', 29)
          .attr('height', 29)
          .attr('clip-path', 'url(#poster-marx-clip)')
          .attr('preserveAspectRatio', 'xMidYMid slice')
          .style('cursor', 'pointer')
          .on('click', (e: MouseEvent) => {
            e.stopPropagation();
            atlasStore.openDossier({ kind: 'person', id: s.person.id });
          });
      } else {
        g.append('circle')
          .attr('cx', 0)
          .attr('cy', 0)
          .attr('r', 11.5)
          .attr('fill', darkCanvas ? '#1a2232' : '#ece4d4')
          .attr('stroke', darkCanvas ? '#c9a96e' : '#8e7e67')
          .attr('stroke-width', 1.35)
          .style('cursor', 'pointer')
          .on('click', (e: MouseEvent) => {
            e.stopPropagation();
            atlasStore.openDossier({ kind: 'person', id: s.person.id });
          });

        g.append('text')
          .attr('x', 0)
          .attr('y', 0)
          .attr('dy', '0.35em')
          .attr('text-anchor', 'middle')
          .attr('font-family', 'var(--font-display)')
          .attr('font-size', 11)
          .attr('font-weight', 700)
          .attr('fill', darkCanvas ? '#e7cfa0' : '#4a4034')
          .style('pointer-events', 'none')
          .text(s.person.name_zh.slice(0, 1));
      }

      // 人物名与生卒年横向单行向右展开（完全复刻原站 ARISTOTLE 384–322 BCE 的利落气质）
      const headerText = g
        .append('text')
        .attr('x', isMarx ? 22 : 19)
        .attr('y', 5)
        .style('cursor', 'pointer')
        .on('click', (e: MouseEvent) => {
          e.stopPropagation();
          atlasStore.openDossier({ kind: 'person', id: s.person.id });
        });

      headerText
        .append('tspan')
        .attr('font-family', 'var(--font-display)')
        .attr('font-size', isMarx ? 20 : 16.5)
        .attr('font-weight', 700)
        .attr('letter-spacing', '0.03em')
        .attr('fill', isMarx ? (darkCanvas ? '#f06a74' : '#b52b32') : inkPrimary)
        .text(s.person.name_zh);

      headerText
        .append('tspan')
        .attr('dx', 10)
        .attr('font-family', 'var(--font-mono)')
        .attr('font-size', 10.5)
        .attr('font-weight', 400)
        .attr('fill', inkMuted)
        .text(
          `${s.person.birth_year < 0 ? `前${Math.abs(s.person.birth_year)}` : s.person.birth_year}–${s.person.death_year ?? '今'}`,
        );
    });

    // Layer 3 · 45° 彩色珠链论断行
    const claimLayer = zoomLayer.append('g').attr('class', 'debates-claim-layer');
    const allPositionedClaims = sections.flatMap((s) => s.claims);

    const obs = claimLayer
      .selectAll<SVGGElement, PositionedClaim>('g.debate-claim')
      .data(allPositionedClaims, (c) => c.id)
      .join('g')
      .attr('class', 'debate-claim')
      .attr('data-claim-id', (c) => c.id)
      .attr('transform', (c) => `translate(${c.x}, ${c.y})`)
      .style('cursor', 'pointer');

    // 左侧仅保留等宽 4 位年份（彻底消除变长关键词造成的锯齿边缘！）
    obs
      .append('text')
      .attr('class', 'claim-year')
      .attr('x', -12)
      .attr('y', 4)
      .attr('text-anchor', 'end')
      .attr('font-family', 'var(--font-mono)')
      .attr('font-size', 9.5)
      .attr('fill', yearMuted)
      .text((c) => (c.year < 0 ? `-${Math.abs(c.year)}` : String(c.year)));

    // 悬停/聚焦外圈光环（原站标志性 crisp ring）
    obs
      .append('circle')
      .attr('class', 'claim-ring')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 7.2)
      .attr('fill', 'none')
      .attr('stroke', inkPrimary)
      .attr('stroke-width', 1.8)
      .attr('opacity', 0);

    // 鲜明学科彩色珠点（直径 ~9px，一眼串成笔直 45° 视觉主轴）
    obs
      .append('circle')
      .attr('class', 'claim-dot')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', (c) => (c.author_id === 'person-marx' ? 4.8 : 4.3))
      .attr('fill', (c) => claimDotColor(c))
      .attr('stroke', surfaceBg)
      .attr('stroke-width', 1.2);

    // 论断正文：对中文全角起首标点「 / 《 做 -4.5px 光学悬挂补偿，让每一行起笔肉眼齐如刀切！
    obs
      .append('text')
      .attr('class', 'claim-text')
      .attr('x', (c) => (/^[「《“（]/.test(c.claim_text) ? 8.5 : 13))
      .attr('y', 4.2)
      .attr('font-family', 'var(--font-serif)')
      .attr('font-size', 12.5)
      .attr('fill', inkPrimary)
      .text((c) => c.claim_text);

    // 交互：悬停亮起对应弧线（无杂乱黑框遮字）；单击立刻进入「45° 聚焦折叠」；再次点击已聚焦论断打开原典抽屉
    obs
      .on('mouseenter', (_e: MouseEvent, c) => setHoveredClaimId(c.id))
      .on('mouseleave', () => setHoveredClaimId(null))
      .on('click', (event: MouseEvent, c) => {
        event.stopPropagation();
        if (focusClaimId === c.id) {
          atlasStore.openDossier({ kind: 'claim', id: c.id });
        } else {
          setHoveredClaimId(null);
          setTooltip(null);
          setFocusClaimId(c.id);
        }
      });

    // d3-zoom 平移与缩放
    const rect = svgEl.getBoundingClientRect();
    const w = rect.width || 1200;
    const h = rect.height || 720;
    const zb = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [w, h],
      ])
      .scaleExtent([0.32, 3.8])
      .on('zoom', (ev) => {
        zoomLayer.attr('transform', ev.transform.toString());
        setZoomK(ev.transform.k);
      });
    zoomRef.current = zb;
    svg.call(zb).on('dblclick.zoom', null);

    // 智能初始取景：聚焦折叠态居中完整展示所有关联论断；全景态优雅居中展示马克思及核心前后继者
    if (focusClaimId) {
      const xs = sections.flatMap((s) => [s.x, ...s.claims.map((c) => c.x)]);
      const ys = sections.flatMap((s) => [s.y, ...s.claims.map((c) => c.y)]);
      const minX = Math.min(...xs) - 160;
      const maxX = Math.max(...xs) + 560;
      const minY = Math.min(...ys) - 90;
      const maxY = Math.max(...ys) + 120;
      const spanW = Math.max(400, maxX - minX);
      const spanH = Math.max(320, maxY - minY);
      const fitK = Math.max(0.55, Math.min(1.12, Math.min((w - 100) / spanW, (h - 90) / spanH)));
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      svg.call(
        zb.transform,
        zoomIdentity.translate(w / 2 - cx * fitK, h / 2 - cy * fitK).scale(fitK),
      );
    } else {
      const marxSec = sections.find((s) => s.person.id === 'person-marx');
      if (marxSec) {
        const k = 0.88;
        const focusX = marxSec.x + 260;
        const focusY = marxSec.y + 115;
        svg.call(
          zb.transform,
          zoomIdentity.translate(w / 2 - focusX * k, h / 2 - focusY * k).scale(k),
        );
      } else {
        const fitK = Math.min(w / width, h / height) * 0.9;
        svg.call(
          zb.transform,
          zoomIdentity
            .translate((w - width * fitK) / 2, (h - height * fitK) / 2)
            .scale(Math.max(0.45, Math.min(1.25, fitK))),
        );
      }
    }

    return () => {
      svg.on('.zoom', null);
    };
  }, [
    sections,
    visibleArcs,
    claimCoords,
    width,
    height,
    index,
    focusClaimId,
    darkCanvas,
    marxPortraitSrc,
  ]);

  // 悬停 / 聚焦 / 时间游标高亮联动（0 重绘，丝滑切换透明度）
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const svg = select(svgEl);

    const activeClaim =
      hoveredClaimId ?? focusClaimId ?? (selectedId?.startsWith('claim-') ? selectedId : null);
    const activeArc = hoveredArcId ?? (selectedId?.startsWith('rel-') ? selectedId : null);

    const connectedClaims = new Set<string>();
    const connectedAuthors = new Set<string>();

    if (activeClaim) {
      connectedClaims.add(activeClaim);
      const acObj = claimCoords.get(activeClaim);
      if (acObj) connectedAuthors.add(acObj.author_id);
      for (const r of visibleArcs) {
        if (r.source === activeClaim || r.target === activeClaim) {
          connectedClaims.add(r.source);
          connectedClaims.add(r.target);
          const sObj = claimCoords.get(r.source);
          const tObj = claimCoords.get(r.target);
          if (sObj) connectedAuthors.add(sObj.author_id);
          if (tObj) connectedAuthors.add(tObj.author_id);
        }
      }
    }
    if (activeArc) {
      const r = visibleArcs.find((x) => x.id === activeArc);
      if (r) {
        connectedClaims.add(r.source);
        connectedClaims.add(r.target);
        const sObj = claimCoords.get(r.source);
        const tObj = claimCoords.get(r.target);
        if (sObj) connectedAuthors.add(sObj.author_id);
        if (tObj) connectedAuthors.add(tObj.author_id);
      }
    }

    const hasHoverFocus = Boolean(hoveredClaimId || hoveredArcId);
    const dimOpacity = hasHoverFocus ? 0.11 : 1;

    svg.selectAll<SVGGElement, ClaimSection>('g.debate-section').each(function (s) {
      const visible = !hasHoverFocus || connectedAuthors.has(s.person.id);
      select(this).attr('opacity', visible ? 1 : 0.14);
    });

    svg.selectAll<SVGGElement, PositionedClaim>('g.debate-claim').each(function (c) {
      const timeVis = c.year <= cursorYear;
      const hit = !hasHoverFocus || connectedClaims.has(c.id);
      const isPrimary = c.id === hoveredClaimId || c.id === focusClaimId || c.id === selectedId;
      select(this).attr('opacity', !timeVis ? 0.1 : hit ? 1 : dimOpacity);
      select(this)
        .select('circle.claim-ring')
        .attr('opacity', isPrimary ? 1 : 0);
      select(this)
        .select('text.claim-text')
        .attr('font-weight', isPrimary ? 700 : 400);
    });

    svg.selectAll<SVGPathElement, AtlasRelation>('path.debate-arc').each(function (r) {
      const sc = claimCoords.get(r.source);
      const tc = claimCoords.get(r.target);
      const timeVis = (sc?.year ?? 0) <= cursorYear && (tc?.year ?? 0) <= cursorYear;
      const isDirect =
        (hoveredClaimId !== null && (r.source === hoveredClaimId || r.target === hoveredClaimId)) ||
        (activeArc !== null && r.id === activeArc);

      if (!timeVis) {
        select(this).attr('opacity', 0.04);
      } else if (hasHoverFocus) {
        select(this)
          .attr('opacity', isDirect ? 0.96 : 0.06)
          .attr('stroke-width', isDirect ? 2.4 : 0.9);
      } else {
        select(this)
          .attr('opacity', focusClaimId ? 0.78 : darkCanvas ? 0.42 : 0.46)
          .attr('stroke-width', r.type === 'extends' ? 1 : focusClaimId ? 1.85 : 1.3);
      }
    });
  }, [
    hoveredClaimId,
    hoveredArcId,
    focusClaimId,
    selectedId,
    cursorYear,
    visibleArcs,
    claimCoords,
    darkCanvas,
  ]);

  useEffect(() => {
    if (!focusRequest || !svgRef.current || !zoomRef.current) return;
    const pc = claimCoords.get(focusRequest.entityId);
    if (!pc) return;
    const rect = svgRef.current.getBoundingClientRect();
    const w = rect.width || 1200;
    const h = rect.height || 720;
    const k = 1.08;
    select(svgRef.current)
      .transition()
      .duration(480)
      .call(
        zoomRef.current.transform,
        zoomIdentity.translate(w / 2 - (pc.x + 180) * k, h / 2 - pc.y * k).scale(k),
      );
  }, [focusRequest, claimCoords]);

  function resetPosterView() {
    const svgEl = svgRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !zb) return;
    const rect = svgEl.getBoundingClientRect();
    const w = rect.width || 1200;
    const h = rect.height || 720;
    const fitK = Math.min(w / width, h / height) * 0.9;
    select(svgEl)
      .transition()
      .duration(360)
      .call(
        zb.transform,
        zoomIdentity
          .translate((w - width * fitK) / 2, (h - height * fitK) / 2)
          .scale(Math.max(0.4, Math.min(1.25, fitK))),
      );
  }

  return (
    <div
      ref={stageRef}
      class={`lens-stage poster-stage${darkCanvas ? ' poster-dark' : ''}`}
      data-lens="debates"
      data-debate-mode="poster"
    >
      {/* 固定右上角统一视图模式切换（与剧场模式像素级完全同位，绝不跳动） */}
      <div class="debate-mode-switch debate-mode-pinned" role="group" aria-label="交锋视图模式">
        <button
          type="button"
          class="debate-mode-btn"
          onClick={() => atlasStore.setDebateViewMode('theatre')}
        >
          <BookOpen size={12} />
          <span>五大交锋剧场</span>
        </button>
        <button type="button" class="debate-mode-btn active" aria-pressed="true">
          <GitBranch size={12} />
          <span>45° 谱系海报</span>
        </button>
      </div>

      {/* 借鉴原站 · 左侧极简竖排圆形控制键（放大 / 缩小 / 居中全览 / 纸面暗夜切换） */}
      <div class="poster-left-rail" aria-label="45° 海报画布控制">
        <button
          type="button"
          class="poster-circle-btn"
          title={`放大画布 (${zoomK.toFixed(1)}×)`}
          aria-label="放大"
          onClick={() =>
            svgRef.current &&
            zoomRef.current &&
            select(svgRef.current).transition().duration(220).call(zoomRef.current.scaleBy, 1.32)
          }
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          class="poster-circle-btn"
          title="缩小画布"
          aria-label="缩小"
          onClick={() =>
            svgRef.current &&
            zoomRef.current &&
            select(svgRef.current)
              .transition()
              .duration(220)
              .call(zoomRef.current.scaleBy, 1 / 1.32)
          }
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          class="poster-circle-btn"
          title="适配全图"
          aria-label="适配全图"
          onClick={resetPosterView}
        >
          <Maximize2 size={14} />
        </button>
        <button
          type="button"
          class="poster-circle-btn"
          title={darkCanvas ? '切回典籍纸面底色' : '切换黑曜石暗夜对比模式'}
          aria-label="切换明暗底色"
          onClick={() => setDarkCanvas((v) => !v)}
        >
          {darkCanvas ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {/* 45° 主 SVG（点击任意空白处自动退出聚焦折叠并关闭抽屉） */}
      <svg
        ref={svgRef}
        class="debates-svg"
        width="100%"
        height="100%"
        style={{ display: 'block', cursor: 'grab' }}
        onClick={() => {
          if (focusClaimId) setFocusClaimId(null);
          atlasStore.closeDossier();
        }}
      />

      {/* 借鉴原站 · 左下无框呼吸感交互微胶囊（集「退出聚焦 / 学科色点图例筛选 / 绿红弧开关」于一体） */}
      <div class="poster-bottom-legend" aria-label="学科图例与弧线筛选">
        {focusClaimId && focusedClaim && (
          <div class="poster-focus-row">
            <button
              type="button"
              class="poster-micro-pill poster-clear-pill"
              onClick={() => setFocusClaimId(null)}
            >
              <X size={12} />
              <span>退出聚焦（返回全部 93 条）</span>
            </button>
            <button
              type="button"
              class="poster-micro-pill poster-dossier-pill"
              onClick={() => atlasStore.openDossier({ kind: 'claim', id: focusedClaim.id })}
            >
              <span>查阅当前论断原典档案 ↗</span>
            </button>
          </div>
        )}

        <div class="poster-pill-row" role="group" aria-label="学科筛选（点击即过滤）">
          <button
            type="button"
            class={`poster-micro-pill${activeCat === 'all' ? ' active' : ''}`}
            onClick={() => setActiveCat('all')}
          >
            <span>全部学科</span>
          </button>
          {(Object.entries(CLAIM_CATEGORY_LABELS) as Array<[ClaimCategory, string]>).map(
            ([catKey, catLabel]) => (
              <button
                key={catKey}
                type="button"
                class={`poster-micro-pill${activeCat === catKey ? ' active' : ''}`}
                onClick={() => setActiveCat((prev) => (prev === catKey ? 'all' : catKey))}
              >
                <span class="filter-dot" style={{ background: CATEGORY_COLORS[catKey] }} />
                <span>{catLabel}</span>
              </button>
            ),
          )}
        </div>

        <div class="poster-pill-row" role="group" aria-label="弧线方向开关">
          {(
            [
              ['agreement_with', '↙ 同意继承', '#2d8a4e'],
              ['disagreement_with', '↗ 批判反驳', '#c9343e'],
              ['extends', '⋯ 内部演进', '#8b7b63'],
            ] as const
          ).map(([key, label, color]) => (
            <button
              key={key}
              type="button"
              class={`poster-micro-pill poster-arc-pill${relFilters[key] ? ' active' : ''}`}
              aria-pressed={relFilters[key] ? 'true' : 'false'}
              onClick={() => setRelFilters((prev) => ({ ...prev, [key]: !prev[key] }))}
            >
              <span class="filter-dot" style={{ background: color }} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div class="poster-colophon">
          <strong>45° 思想论战谱系</strong>
          <span>· 悬停论断聚光连线，单击折叠聚焦关联谱系</span>
        </div>
      </div>

      {tooltip && (
        <div class="canvas-tooltip" style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}>
          <div class="canvas-tooltip-kicker">{tooltip.kicker}</div>
          <div class="canvas-tooltip-title">{tooltip.title}</div>
          <div class="canvas-tooltip-sub">{tooltip.sub}</div>
        </div>
      )}
    </div>
  );
}
