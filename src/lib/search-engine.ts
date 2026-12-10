// Marx Atlas v3 · MiniSearch 全实体跨语种搜索引擎
// 支持中/德/英/法/别名互查 + CJK Bigram 分词 + 7 类实体（含核心书信与原典直引全文）

import MiniSearch from 'minisearch';
import type { AtlasDataset, EntityType } from '../types/atlas.ts';

export interface SearchDoc {
  id: string;
  entityType: EntityType;
  title: string;
  subtitle: string;
  aliases: string;
  body: string;
  year?: number;
}

export interface AtlasSearchHit {
  id: string;
  entityType: EntityType;
  title: string;
  subtitle: string;
  year?: number;
  score: number;
}

const CJK_RE = /[\u4e00-\u9fff]/;

/**
 * 中英德法混合分词器：
 * - 拉丁词（德/英/法）：按词切分并归一化小写、去除变音符（ö→o, ü→u, é→e）
 * - 中文（CJK）：单字 + 二元 Bigram 组合，兼顾单字与短词精准匹配
 */
export function tokenizeMultilingual(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const chunks = normalized.match(/[\u4e00-\u9fff]+|[a-z0-9]+/g) ?? [];
  const tokens: string[] = [];

  for (const chunk of chunks) {
    if (CJK_RE.test(chunk)) {
      for (let i = 0; i < chunk.length; i++) {
        tokens.push(chunk[i]);
        if (i < chunk.length - 1) {
          tokens.push(chunk.slice(i, i + 2));
        }
      }
    } else {
      tokens.push(chunk);
    }
  }
  return tokens;
}

export class AtlasSearchEngine {
  private ms: MiniSearch<SearchDoc>;
  private docsById = new Map<string, SearchDoc>();

  constructor(dataset: AtlasDataset) {
    this.ms = new MiniSearch<SearchDoc>({
      fields: ['title', 'aliases', 'subtitle', 'body'],
      storeFields: ['id', 'entityType', 'title', 'subtitle', 'year'],
      tokenize: tokenizeMultilingual,
      searchOptions: {
        boost: { title: 4, aliases: 3.2, subtitle: 1.8, body: 1 },
        prefix: true,
        fuzzy: (term) => (term.length >= 4 && !CJK_RE.test(term) ? 0.2 : false),
        combineWith: 'AND',
      },
    });

    const docs: SearchDoc[] = [
      ...dataset.persons.map((p) => ({
        id: p.id,
        entityType: 'person' as const,
        title: p.name_zh,
        subtitle: `${p.name_orig} · ${p.birth_year}–${p.death_year ?? ''}`,
        aliases: p.aliases.join(' '),
        body: `${p.role_summary} ${p.relation_to_marx} ${p.main_place_label} ${p.bio_event_style.join(' ')}`,
        year: p.birth_year,
      })),
      ...dataset.works.map((w) => ({
        id: w.id,
        entityType: 'work' as const,
        title: w.name_zh,
        subtitle: `${w.written_year} · ${w.name_orig}`,
        aliases: w.aliases.join(' '),
        body: `${w.summary} ${w.writing_context} ${w.mega_ref} ${w.key_breakthroughs.join(' ')} ${w.primary_quotes.map((q) => `${q.zh} ${q.orig}`).join(' ')}`,
        year: w.written_year,
      })),
      ...dataset.letters.map((lt) => ({
        id: lt.id,
        entityType: 'letter' as const,
        title: lt.name_zh,
        subtitle: `${lt.date_label} · 致 ${lt.recipient_name_zh}`,
        aliases: `${lt.aliases.join(' ')} ${lt.name_orig} ${lt.recipient_name_orig}`,
        body: `${lt.historical_context} ${lt.theoretical_significance} ${lt.primary_quote.zh} ${lt.primary_quote.orig} ${lt.mega_ref}`,
        year: lt.year,
      })),
      ...dataset.concepts.map((c) => ({
        id: c.id,
        entityType: 'concept' as const,
        title: c.name_zh,
        subtitle: `${c.name_orig} · ${c.proposed_year}`,
        aliases: c.aliases.join(' '),
        body: `${c.definition_plain} ${c.philology_note} ${c.primary_quotes.map((q) => `${q.zh} ${q.orig}`).join(' ')} ${c.successor_notes.map((s) => `${s.successor_name_zh} ${s.key_concept}`).join(' ')}`,
        year: c.proposed_year,
      })),
      ...dataset.events.map((ev) => ({
        id: ev.id,
        entityType: 'event' as const,
        title: ev.name_zh,
        subtitle: `${ev.date_label}`,
        aliases: `${ev.year} ${ev.name_orig ?? ''}`,
        body: ev.description,
        year: ev.year,
      })),
      ...dataset.places.map((pl) => ({
        id: pl.id,
        entityType: 'place' as const,
        title: pl.name_zh,
        subtitle: `${pl.name_orig} · ${pl.country_hist}`,
        aliases: pl.aliases.join(' '),
        body: `${pl.significance} ${pl.addresses.join(' ')}`,
      })),
      ...dataset.claims.map((cl) => ({
        id: cl.id,
        entityType: 'claim' as const,
        title: cl.name_zh,
        subtitle: `${cl.year} · ${cl.keywords}`,
        aliases: cl.name_orig ?? '',
        body: `${cl.claim_text} ${cl.reference} ${cl.primary_quote ? `${cl.primary_quote.zh} ${cl.primary_quote.orig}` : ''}`,
        year: cl.year,
      })),
    ];

    docs.forEach((d) => this.docsById.set(d.id, d));
    this.ms.addAll(docs);
  }

  search(query: string, limit = 30): AtlasSearchHit[] {
    const q = query.trim();
    if (!q) return [];

    let raw = this.ms.search(q);
    if (raw.length === 0) {
      raw = this.ms.search(q, { combineWith: 'OR' });
    }

    return raw.slice(0, limit).map((r) => {
      const doc = this.docsById.get(String(r.id));
      return {
        id: String(r.id),
        entityType: (doc?.entityType ?? r.entityType) as EntityType,
        title: doc?.title ?? String(r.title),
        subtitle: doc?.subtitle ?? String(r.subtitle ?? ''),
        year: doc?.year,
        score: r.score,
      };
    });
  }
}
