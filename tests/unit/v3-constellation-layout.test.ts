// Marx Atlas v3 · 专题 1 分层语义星图布局单元测试

import { describe, it, expect } from 'vitest';
import { loadCanonicalFromDisk } from '../../scripts/validate-data.ts';
import {
  computeClusterFocusConstellation,
  computeFullAstrolabeLayout,
  computeMacroConstellation,
  ERA_CLUSTERS,
} from '../../src/lenses/constellation/layout.ts';
import type { AtlasDataset } from '../../src/types/atlas.ts';

const raw = loadCanonicalFromDisk();
const dataset: AtlasDataset = {
  meta: {
    version: '3.0.0',
    generated_at: '2026-12-10',
    counts: {
      eras: raw.eras.length,
      places: raw.places.length,
      itinerary: raw.itinerary.length,
      persons: raw.persons.length,
      works: raw.works.length,
      letters: raw.letters.length,
      events: raw.events.length,
      concepts: raw.concepts.length,
      successor_notes: raw.concepts.reduce((s, c) => s + c.successor_notes.length, 0),
      claims: raw.claims.length,
      debates: raw.debates.length,
      debate_exchanges: raw.debates.reduce((s, d) => s + d.exchanges.length, 0),
      learning_paths: raw.learning_paths.length,
      relations: raw.relations.length,
      primary_quotes_total: 146,
    },
  },
  ...raw,
};

describe('Marx Atlas v3 · 分层语义星图布局', () => {
  it('宏观首屏：仅呈现马克思星核 + 5 大时代星团 + 15 核心星标（共 21 节点，零拥挤）', () => {
    const macro = computeMacroConstellation(dataset);
    expect(macro.nodes.length).toBe(21);
    expect(macro.nodeMap.get('person-marx')?.tier).toBe('core');
    const clusters = macro.nodes.filter((n) => n.entityType === 'cluster');
    expect(clusters.length).toBe(5);
    expect(macro.edges.length).toBe(20);
  });

  it('语义潜入：点击任一星团展开该时代全部人物/著作/书信/概念并保留星团元信息', () => {
    for (const cl of ERA_CLUSTERS) {
      const focused = computeClusterFocusConstellation(dataset, cl.id);
      expect(focused.activeCluster?.id).toBe(cl.id);
      expect(focused.nodes.length).toBeGreaterThanOrEqual(10);
      expect(focused.nodeMap.get(cl.id)?.x).toBe(0);
      expect(focused.nodeMap.get(cl.id)?.y).toBe(0);
    }
  });

  it('全图星盘模式：支持按实体类型开关并可展开 16 位百年后来者', () => {
    const base = computeFullAstrolabeLayout(dataset, {
      persons: true,
      works: true,
      letters: true,
      events: true,
      concepts: true,
      showSuccessors: false,
    });
    const withSucc = computeFullAstrolabeLayout(dataset, {
      persons: true,
      works: true,
      letters: true,
      events: true,
      concepts: true,
      showSuccessors: true,
    });
    expect(withSucc.nodes.length).toBeGreaterThan(base.nodes.length + 10);
    expect(base.nodes.some((n) => n.entityType === 'letter')).toBe(true);
  });
});
