// Marx Atlas v3 · MiniSearch 跨语种检索引擎单元测试（覆盖 7 大实体含核心书信与原典直引）

import { describe, it, expect } from 'vitest';
import { loadCanonicalFromDisk } from '../../scripts/validate-data.ts';
import { AtlasSearchEngine, tokenizeMultilingual } from '../../src/lib/search-engine.ts';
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

const engine = new AtlasSearchEngine(dataset);

describe('AtlasSearchEngine v3 · 中/德/英/法全实体与原典直引检索', () => {
  it('tokenizeMultilingual 同时切分中文 Bigram 与去除变音符的拉丁词', () => {
    const tokens = tokenizeMultilingual('异化 Entfremdung rücksichtslose');
    expect(tokens).toContain('异化');
    expect(tokens).toContain('entfremdung');
    expect(tokens).toContain('rucksichtslose');
  });

  it('搜德文原词 Entfremdung 精准命中「异化」概念', () => {
    const hits = engine.search('Entfremdung');
    expect(hits.some((h) => h.id === 'concept-alienation')).toBe(true);
  });

  it('搜「魏德迈」或「Weydemeyer」精准命中 1852 核心书信', () => {
    const hitsZh = engine.search('魏德迈');
    expect(hitsZh.some((h) => h.entityType === 'letter' && h.id === 'letter-1852-weydemeyer')).toBe(
      true,
    );
    const hitsEn = engine.search('Weydemeyer');
    expect(hitsEn.some((h) => h.id === 'letter-1852-weydemeyer')).toBe(true);
  });

  it('搜原典直引中的法文关键词 fatalite 命中 1881 致查苏利奇复信', () => {
    const hits = engine.search('fatalite');
    expect(hits.some((h) => h.id === 'letter-1881-zasulich')).toBe(true);
  });

  it('搜中文「李嘉图」精准命中大卫·李嘉图人物档案', () => {
    const hits = engine.search('李嘉图');
    expect(hits[0]?.id).toBe('person-ricardo');
  });
});
