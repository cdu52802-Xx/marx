// Marx Atlas v3 · 八重权威学术与反脏数据校验门禁单元测试

import { describe, it, expect } from 'vitest';
import { loadCanonicalFromDisk, validateAtlasData } from '../../scripts/validate-data.ts';

describe('Marx Atlas v3 · 八重权威学术与反脏数据门禁', () => {
  const data = loadCanonicalFromDisk();
  const result = validateAtlasData(data);

  it('全部 8 重门禁通过（0 error）', () => {
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('十二表实体规模与原典直引覆盖率全部达标', () => {
    expect(result.stats.eras).toBe(4);
    expect(result.stats.places).toBe(15);
    expect(result.stats.itinerary).toBe(13);
    expect(result.stats.persons).toBe(45);
    expect(result.stats.works).toBe(23);
    expect(result.stats.letters).toBe(10);
    expect(result.stats.events).toBe(32);
    expect(result.stats.concepts).toBe(14);
    expect(result.stats.successor_notes).toBe(45);
    expect(result.stats.claims).toBe(93);
    expect(result.stats.debates).toBe(5);
    expect(result.stats.debate_exchanges).toBeGreaterThanOrEqual(18);
    expect(result.stats.learning_paths).toBe(3);
    expect(result.stats.primary_quotes_total).toBeGreaterThanOrEqual(140);
  });

  it('23 部著作全部具备写作语境、MEGA² 版本史、3+ 结构导读、原典直引与学界争议', () => {
    for (const w of data.works) {
      expect(w.writing_context.length, w.id).toBeGreaterThanOrEqual(25);
      expect(w.mega_history.length, w.id).toBeGreaterThanOrEqual(20);
      expect(w.structure_outline.length, w.id).toBeGreaterThanOrEqual(3);
      expect(w.primary_quotes.length, w.id).toBeGreaterThanOrEqual(1);
      expect(w.scholarly_debates.length, w.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('全部 38 条马克思核心主张与 10 封核心书信 100% 附带双语原典直引', () => {
    const marxClaims = data.claims.filter((c) => c.author_id === 'person-marx');
    expect(marxClaims.length).toBe(38);
    for (const cl of marxClaims) {
      expect(cl.primary_quote, cl.id).toBeDefined();
      expect(cl.primary_quote!.orig.length, cl.id).toBeGreaterThanOrEqual(10);
    }
    expect(data.letters.length).toBe(10);
    for (const lt of data.letters) {
      expect(lt.primary_quote.orig.length, lt.id).toBeGreaterThanOrEqual(10);
    }
  });

  it('彻底杜绝旧版学术误述与已知 404 死链', () => {
    const serialized = JSON.stringify(data);
    expect(serialized).not.toContain('plato.stanford.edu/entries/bruno-bauer/');
    expect(serialized).not.toContain('/bio/marx/index.htm');
    expect(serialized).not.toContain('/bio/engels/index.htm');
    expect(serialized).not.toContain('/chinese/marx-engels/46/index.htm');
    for (const cl of data.claims) {
      expect(cl.reference).not.toMatch(/magee/i);
      expect(cl.claim_text).not.toContain('以低于劳动价值的工资');
    }
  });
});
