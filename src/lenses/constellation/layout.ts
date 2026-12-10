// Marx Atlas v3 · 专题 1「分层语义星图」确定性轨道布局算法
// 彻底告别 v2 首屏倾倒 97 节点 + 160 蛛网线：
//   - 宏观模式（Macro Overview）：马克思星核 + 5 大时代引力星团 + 每星团 3 颗核心星标 = 21 颗大字清晰星标
//   - 潜入模式（Cluster Focus）：点击任一星团展开该时代全部人物/著作/书信/概念/大事（清晰 1-hop 邻域）
//   - 全图模式（Full Astrolabe）：供重度研究者查看全量星盘与实体过滤

import type { AtlasDataset, EntityType } from '../../types/atlas.ts';
import type { ConstellationFilters } from '../../state/store.ts';

export interface EraClusterDef {
  id: string;
  roman: string;
  title_zh: string;
  years: string;
  subtitle_zh: string;
  color: string;
  x: number;
  y: number;
  orbitR: number;
  anchorIds: string[];
}

export const ERA_CLUSTERS: readonly EraClusterDef[] = [
  {
    id: 'cluster-rhineland',
    roman: 'I',
    title_zh: '莱茵兰启蒙与异化觉醒',
    years: '1818–1844',
    subtitle_zh: '颠倒黑格尔国家观，初探异化劳动',
    color: '#8b2635',
    x: -375,
    y: -115,
    orbitR: 118,
    anchorIds: ['person-hegel', 'person-feuerbach', 'concept-alienation'],
  },
  {
    id: 'cluster-paris-brussels',
    roman: 'II',
    title_zh: '唯物史观与革命风暴',
    years: '1845–1849',
    subtitle_zh: '会晤恩格斯，奠基实践哲学与《宣言》',
    color: '#5b3a8c',
    x: 375,
    y: -115,
    orbitR: 118,
    anchorIds: ['person-engels', 'work-communist-manifesto', 'concept-historical-materialism'],
  },
  {
    id: 'cluster-london-capital',
    roman: 'III',
    title_zh: '伦敦苦研与《资本论》',
    years: '1850–1867',
    subtitle_zh: '解剖斯密李嘉图，创立剩余价值论',
    color: '#2d5478',
    x: 365,
    y: 138,
    orbitR: 118,
    anchorIds: ['person-ricardo', 'work-capital-v1', 'concept-surplus-value'],
  },
  {
    id: 'cluster-late-global',
    roman: 'IV',
    title_zh: '第一国际、公社与晚年反思',
    years: '1868–1883',
    subtitle_zh: '巴黎公社、海牙决裂与查苏利奇复信',
    color: '#7c4a2d',
    x: -365,
    y: 138,
    orbitR: 118,
    anchorIds: ['person-bakunin', 'letter-1881-zasulich', 'concept-late-multilinear'],
  },
  {
    id: 'cluster-successors',
    roman: 'V',
    title_zh: '百年回响 · 马克思主义谱系',
    years: '1883–2020+',
    subtitle_zh: '从列宁、卢森堡、葛兰西到大卫·哈维',
    color: '#3c6b4e',
    x: 0,
    y: -205,
    orbitR: 102,
    anchorIds: ['person-lenin', 'person-luxemburg', 'person-gramsci'],
  },
] as const;

export interface ConstellationNode {
  id: string;
  entityType: EntityType | 'cluster';
  label: string;
  subLabel: string;
  year: number;
  x: number;
  y: number;
  radius: number;
  color: string;
  tier: 'core' | 'cluster' | 'anchor' | 'detail';
  clusterId?: string;
}

export interface ConstellationEdge {
  id: string;
  source: string;
  target: string;
  type: string;
  color: string;
  dashed: boolean;
}

export interface ConstellationLayoutResult {
  nodes: ConstellationNode[];
  edges: ConstellationEdge[];
  nodeMap: Map<string, ConstellationNode>;
  activeCluster: EraClusterDef | null;
}

const TYPE_COLOR: Record<EntityType, string> = {
  person: '#5b3a8c',
  work: '#2d5478',
  letter: '#7c4a2d',
  event: '#b85328',
  concept: '#3c6b4e',
  place: '#866d4e',
  claim: '#5b3a8c',
};

function shortPersonLabel(name: string): string {
  const parts = name.split('·');
  if (parts.length >= 2 && name.length > 7) {
    return parts[parts.length - 1];
  }
  return name;
}

function shortEntityLabel(name: string, max = 12): string {
  const base = name.split('（')[0];
  const cleaned =
    base.startsWith('《') && base.endsWith('》') ? base.slice(1, -1) : base.replace(/[《》]/g, '');
  if (cleaned.length <= max) return cleaned;
  if (cleaned.includes('与') && cleaned.split('与')[0].length >= 4) {
    return cleaned.split('与')[0];
  }
  return `${cleaned.slice(0, max - 1)}…`;
}

function assignClusterForEntity(
  entityType: EntityType,
  id: string,
  eraId: string | undefined,
  group?: string,
  year?: number,
): string {
  if (entityType === 'person') {
    if (group === 'successors') return 'cluster-successors';
    if (group === 'sources_economy') return 'cluster-london-capital';
    if (group === 'sources_philosophy' || group === 'young_hegelians') return 'cluster-rhineland';
    if (group === 'sources_socialism' || id === 'person-engels' || id === 'person-proudhon')
      return 'cluster-paris-brussels';
    if (
      id === 'person-bakunin' ||
      id === 'person-lassalle' ||
      id === 'person-zasulich' ||
      id === 'person-morgan' ||
      id === 'person-bebel' ||
      id === 'person-kautsky'
    )
      return 'cluster-late-global';
    if (
      id === 'person-heinrich-marx' ||
      id === 'person-ludwig-westphalen' ||
      id === 'person-jenny-marx'
    )
      return 'cluster-rhineland';
    return 'cluster-late-global';
  }
  if (eraId === 'era-rhineland') return 'cluster-rhineland';
  if (eraId === 'era-paris-brussels') return 'cluster-paris-brussels';
  if (eraId === 'era-revolution-soho') return 'cluster-london-capital';
  if (eraId === 'era-capital-late') {
    if (year !== undefined && year <= 1867 && id !== 'work-capital-v3') {
      return 'cluster-london-capital';
    }
    return 'cluster-late-global';
  }
  return 'cluster-london-capital';
}

/**
 * 模式 A：宏观 5 大时代星团首屏（默认仅 ~21 颗大字清晰星标，零拥挤）
 */
export function computeMacroConstellation(dataset: AtlasDataset): ConstellationLayoutResult {
  const nodes: ConstellationNode[] = [];
  const edges: ConstellationEdge[] = [];

  // 1. 中央马克思星核
  nodes.push({
    id: 'person-marx',
    entityType: 'person',
    label: '卡尔·马克思',
    subLabel: 'Karl Marx · 1818–1883',
    year: 1818,
    x: 0,
    y: 12,
    radius: 30,
    color: '#8b2635',
    tier: 'core',
  });

  const entityLookup = new Map<
    string,
    { entityType: EntityType; label: string; subLabel: string; year: number; color: string }
  >();
  dataset.persons.forEach((p) =>
    entityLookup.set(p.id, {
      entityType: 'person',
      label: shortPersonLabel(p.name_zh),
      subLabel: `${p.name_zh} · ${p.role_summary}`,
      year: p.birth_year,
      color: TYPE_COLOR.person,
    }),
  );
  dataset.works.forEach((w) =>
    entityLookup.set(w.id, {
      entityType: 'work',
      label: shortEntityLabel(w.name_zh, 11),
      subLabel: `${w.written_year} · ${w.mega_ref}`,
      year: w.written_year,
      color: TYPE_COLOR.work,
    }),
  );
  dataset.letters.forEach((lt) =>
    entityLookup.set(lt.id, {
      entityType: 'letter',
      label: shortEntityLabel(lt.name_zh, 10),
      subLabel: `${lt.date_label} · 书信`,
      year: lt.year,
      color: TYPE_COLOR.letter,
    }),
  );
  dataset.concepts.forEach((c) =>
    entityLookup.set(c.id, {
      entityType: 'concept',
      label: shortEntityLabel(c.name_zh, 10),
      subLabel: c.name_orig,
      year: c.proposed_year,
      color: TYPE_COLOR.concept,
    }),
  );

  // 2. 五大星团枢纽 + 每星团 3 颗大号外围星标（方向精准朝向外侧避免与中央/顶栏/底栏碰撞）
  const anchorAnglesByCluster: Record<string, number[]> = {
    'cluster-rhineland': [-2.65, -1.75, 2.75],
    'cluster-paris-brussels': [-1.35, -0.48, 0.42],
    'cluster-london-capital': [-0.35, 0.42, 1.32],
    'cluster-late-global': [1.82, 2.68, -2.85],
    'cluster-successors': [-2.85, 0.1, -0.25],
  };

  for (const cl of ERA_CLUSTERS) {
    nodes.push({
      id: cl.id,
      entityType: 'cluster',
      label: `${cl.roman} · ${cl.title_zh}`,
      subLabel: `${cl.years} · 点击潜入时代星团`,
      year: Number(cl.years.slice(0, 4)),
      x: cl.x,
      y: cl.y,
      radius: 22,
      color: cl.color,
      tier: 'cluster',
      clusterId: cl.id,
    });

    edges.push({
      id: `edge-core-${cl.id}`,
      source: 'person-marx',
      target: cl.id,
      type: 'era_orbit',
      color: cl.color,
      dashed: cl.id === 'cluster-successors',
    });

    const angles = anchorAnglesByCluster[cl.id] ?? [-0.8, 0, 0.8];
    const customOffsetsForSuccessors: Array<[number, number]> = [
      [-126, -32],
      [126, -32],
      [0, -96],
    ];
    cl.anchorIds.forEach((aid, idx) => {
      const info = entityLookup.get(aid);
      if (!info) return;
      const a = angles[idx % angles.length];
      const dist = 124;
      const ox =
        cl.id === 'cluster-successors' ? customOffsetsForSuccessors[idx][0] : Math.cos(a) * dist;
      const oy =
        cl.id === 'cluster-successors'
          ? customOffsetsForSuccessors[idx][1]
          : Math.sin(a) * dist * 0.78;
      nodes.push({
        id: aid,
        entityType: info.entityType,
        label: info.label,
        subLabel: info.subLabel,
        year: info.year,
        x: cl.x + ox,
        y: cl.y + oy,
        radius: 10.5,
        color: info.color,
        tier: 'anchor',
        clusterId: cl.id,
      });
      edges.push({
        id: `edge-${cl.id}-${aid}`,
        source: cl.id,
        target: aid,
        type: 'cluster_anchor',
        color: cl.color,
        dashed: false,
      });
    });
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  return { nodes, edges, nodeMap, activeCluster: null };
}

/**
 * 模式 B：语义潜入单个时代星团（清晰径向双环展开该时代全部人物/著作/书信/概念/大事）
 */
export function computeClusterFocusConstellation(
  dataset: AtlasDataset,
  clusterId: string,
): ConstellationLayoutResult {
  const cluster = ERA_CLUSTERS.find((c) => c.id === clusterId) ?? ERA_CLUSTERS[0];
  const nodes: ConstellationNode[] = [];
  const edges: ConstellationEdge[] = [];

  // 星团中心
  nodes.push({
    id: cluster.id,
    entityType: 'cluster',
    label: `${cluster.roman} · ${cluster.title_zh}`,
    subLabel: `${cluster.years} · ${cluster.subtitle_zh}`,
    year: Number(cluster.years.slice(0, 4)),
    x: 0,
    y: 0,
    radius: 26,
    color: cluster.color,
    tier: 'core',
    clusterId: cluster.id,
  });

  // 收集归属该星团的所有实体（优先人物、著作、书信、概念、重要大事）
  const innerRing: Array<{
    id: string;
    entityType: EntityType;
    label: string;
    subLabel: string;
    year: number;
    color: string;
  }> = [];
  const outerRing: Array<{
    id: string;
    entityType: EntityType;
    label: string;
    subLabel: string;
    year: number;
    color: string;
  }> = [];

  for (const p of dataset.persons) {
    if (p.id === 'person-marx') continue;
    const cid = assignClusterForEntity('person', p.id, undefined, p.group, p.birth_year);
    if (cid !== cluster.id) continue;
    innerRing.push({
      id: p.id,
      entityType: 'person',
      label: shortPersonLabel(p.name_zh),
      subLabel: `${p.name_zh} (${p.birth_year}–${p.death_year ?? '今'}) · ${p.role_summary}`,
      year: p.birth_year,
      color: TYPE_COLOR.person,
    });
  }

  for (const w of dataset.works) {
    const cid = assignClusterForEntity('work', w.id, w.era_id, undefined, w.written_year);
    if (cid !== cluster.id) continue;
    outerRing.push({
      id: w.id,
      entityType: 'work',
      label: shortEntityLabel(w.name_zh, 14),
      subLabel: `${w.written_year} · ${w.mega_ref}`,
      year: w.written_year,
      color: TYPE_COLOR.work,
    });
  }

  for (const lt of dataset.letters) {
    const cid = assignClusterForEntity('letter', lt.id, lt.era_id, undefined, lt.year);
    if (cid !== cluster.id) continue;
    outerRing.push({
      id: lt.id,
      entityType: 'letter',
      label: shortEntityLabel(lt.name_zh, 13),
      subLabel: `${lt.date_label} · 致 ${lt.recipient_name_zh}`,
      year: lt.year,
      color: TYPE_COLOR.letter,
    });
  }

  for (const c of dataset.concepts) {
    const cid = assignClusterForEntity('concept', c.id, c.era_id, undefined, c.proposed_year);
    if (cid !== cluster.id) continue;
    innerRing.push({
      id: c.id,
      entityType: 'concept',
      label: shortEntityLabel(c.name_zh, 12),
      subLabel: `${c.name_orig} · ${c.proposed_year}`,
      year: c.proposed_year,
      color: TYPE_COLOR.concept,
    });
  }

  for (const ev of dataset.events) {
    if (ev.importance < 2) continue;
    const cid = assignClusterForEntity('event', ev.id, ev.era_id, undefined, ev.year);
    if (cid !== cluster.id) continue;
    outerRing.push({
      id: ev.id,
      entityType: 'event',
      label: shortEntityLabel(ev.name_zh, 13),
      subLabel: ev.date_label,
      year: ev.year,
      color: TYPE_COLOR.event,
    });
  }

  // 如果某星团内圈节点很多（如百年回响有 16 位后来者），均匀拆分到内外两圈避免挤碰
  if (innerRing.length > 10 && outerRing.length < 4) {
    const moved = innerRing.splice(8);
    outerRing.push(...moved);
  }

  const placeRing = (
    items: typeof innerRing,
    rx: number,
    ry: number,
    startAngle: number,
    tier: 'anchor' | 'detail',
  ) => {
    items.forEach((it, idx) => {
      const a = startAngle + (idx / Math.max(1, items.length)) * Math.PI * 2;
      nodes.push({
        id: it.id,
        entityType: it.entityType,
        label: it.label,
        subLabel: it.subLabel,
        year: it.year,
        x: Math.cos(a) * rx,
        y: Math.sin(a) * ry,
        radius: tier === 'anchor' ? 11.5 : 9.5,
        color: it.color,
        tier,
        clusterId: cluster.id,
      });
      edges.push({
        id: `focus-hub-${it.id}`,
        source: cluster.id,
        target: it.id,
        type: 'cluster_member',
        color: cluster.color,
        dashed: tier === 'detail',
      });
    });
  };

  placeRing(innerRing, 215, 165, -Math.PI / 2, 'anchor');
  placeRing(outerRing, 420, 295, -Math.PI / 2 + 0.22, 'detail');

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // 叠加该星团内部的真实学术关系边（跨实体连线）
  for (const rel of dataset.relations) {
    if (nodeMap.has(rel.source) && nodeMap.has(rel.target)) {
      edges.push({
        id: rel.id,
        source: rel.source,
        target: rel.target,
        type: rel.type,
        color:
          rel.type === 'opponent' || rel.type === 'disagreement_with'
            ? '#a63832'
            : rel.type === 'friend_collaborator' || rel.type === 'agreement_with'
              ? '#4d7847'
              : '#7d7468',
        dashed: rel.type === 'influences' || rel.type === 'developed_concept',
      });
    }
  }

  return { nodes, edges, nodeMap, activeCluster: cluster };
}

/**
 * 模式 C：全图星盘（供重度研究者查看全量实体与关系网络）
 */
export function computeFullAstrolabeLayout(
  dataset: AtlasDataset,
  filters: ConstellationFilters,
): ConstellationLayoutResult {
  const nodes: ConstellationNode[] = [];

  nodes.push({
    id: 'person-marx',
    entityType: 'person',
    label: '卡尔·马克思',
    subLabel: '1818–1883',
    year: 1818,
    x: 0,
    y: 0,
    radius: 26,
    color: '#8b2635',
    tier: 'core',
  });

  const placeArc = <T>(
    items: T[],
    aStart: number,
    aEnd: number,
    radius: number,
    toNode: (item: T, x: number, y: number) => ConstellationNode,
  ) => {
    const n = items.length;
    if (n === 0) return;
    items.forEach((item, idx) => {
      const t = n === 1 ? 0.5 : idx / (n - 1);
      const a = aStart + t * (aEnd - aStart);
      nodes.push(toNode(item, Math.cos(a) * radius, Math.sin(a) * radius));
    });
  };

  if (filters.persons) {
    const corePersons = dataset.persons.filter(
      (p) => p.id !== 'person-marx' && (filters.showSuccessors || p.group !== 'successors'),
    );
    const leftGroup = corePersons.filter((p) => p.group !== 'successors');
    const succGroup = corePersons.filter((p) => p.group === 'successors');

    placeArc(leftGroup, -Math.PI * 0.92, -Math.PI * 0.08, 290, (p, x, y) => ({
      id: p.id,
      entityType: 'person',
      label: p.name_zh,
      subLabel: p.role_summary,
      year: p.birth_year,
      x,
      y,
      radius: p.id === 'person-engels' ? 15 : 10,
      color: TYPE_COLOR.person,
      tier: 'anchor',
    }));

    if (succGroup.length > 0) {
      placeArc(succGroup, -Math.PI * 0.95, -Math.PI * 0.05, 470, (p, x, y) => ({
        id: p.id,
        entityType: 'person',
        label: p.name_zh,
        subLabel: p.role_summary,
        year: p.birth_year,
        x,
        y,
        radius: 9,
        color: '#6e5299',
        tier: 'detail',
      }));
    }
  }

  if (filters.works) {
    placeArc(dataset.works, Math.PI * 0.06, Math.PI * 0.52, 340, (w, x, y) => ({
      id: w.id,
      entityType: 'work',
      label: shortEntityLabel(w.name_zh, 12),
      subLabel: `${w.written_year} · ${w.mega_ref}`,
      year: w.written_year,
      x,
      y,
      radius: w.id === 'work-capital-v1' || w.id === 'work-communist-manifesto' ? 12 : 9,
      color: TYPE_COLOR.work,
      tier: 'detail',
    }));
  }

  if (filters.letters) {
    placeArc(dataset.letters, Math.PI * 0.56, Math.PI * 0.94, 330, (lt, x, y) => ({
      id: lt.id,
      entityType: 'letter',
      label: shortEntityLabel(lt.name_zh, 11),
      subLabel: lt.date_label,
      year: lt.year,
      x,
      y,
      radius: 9.5,
      color: TYPE_COLOR.letter,
      tier: 'detail',
    }));
  }

  if (filters.concepts) {
    placeArc(dataset.concepts, Math.PI * 0.14, Math.PI * 0.86, 185, (c, x, y) => ({
      id: c.id,
      entityType: 'concept',
      label: shortEntityLabel(c.name_zh, 10),
      subLabel: c.name_orig,
      year: c.proposed_year,
      x,
      y,
      radius: 10.5,
      color: TYPE_COLOR.concept,
      tier: 'anchor',
    }));
  }

  if (filters.events) {
    const majorEvents = dataset.events.filter((e) => e.importance === 3);
    placeArc(majorEvents, Math.PI * 0.06, Math.PI * 0.94, 460, (ev, x, y) => ({
      id: ev.id,
      entityType: 'event',
      label: shortEntityLabel(ev.name_zh, 11),
      subLabel: ev.date_label,
      year: ev.year,
      x,
      y,
      radius: 8,
      color: TYPE_COLOR.event,
      tier: 'detail',
    }));
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edges: ConstellationEdge[] = [];
  for (const r of dataset.relations) {
    if (nodeMap.has(r.source) && nodeMap.has(r.target)) {
      edges.push({
        id: r.id,
        source: r.source,
        target: r.target,
        type: r.type,
        color:
          r.type === 'opponent' || r.type === 'disagreement_with'
            ? '#a63832'
            : r.type === 'friend_collaborator'
              ? '#4d7847'
              : '#9a9083',
        dashed: r.type === 'influences' || r.type === 'developed_concept',
      });
    }
  }

  return { nodes, edges, nodeMap, activeCluster: null };
}
