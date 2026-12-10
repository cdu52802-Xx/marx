// Marx Atlas v3 · ⌘K 跨语种全实体命令搜索（MiniSearch 驱动 · 7 大实体含核心书信与原典直引）

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Search, X } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';
import { AtlasSearchEngine, type AtlasSearchHit } from '../lib/search-engine.ts';
import type { EntityType } from '../types/atlas.ts';

const TYPE_META: Record<EntityType, { label: string; color: string }> = {
  person: { label: '人物', color: 'var(--entity-person)' },
  work: { label: '著作', color: 'var(--entity-work)' },
  letter: { label: '书信', color: 'var(--entity-letter)' },
  concept: { label: '概念', color: 'var(--entity-concept)' },
  event: { label: '事件', color: 'var(--entity-event)' },
  place: { label: '地点', color: 'var(--entity-place)' },
  claim: { label: '主张', color: 'var(--accent-marx)' },
};

const EXPLORE_GROUPS = [
  {
    title: '§ 核心人物与交锋对手',
    chips: [
      '马克思',
      '恩格斯',
      '燕妮',
      '黑格尔',
      '费尔巴哈',
      '亚当·斯密',
      '李嘉图',
      '蒲鲁东',
      '巴枯宁',
      '拉萨尔',
    ],
  },
  {
    title: '§ 核心概念（支持德/英/法原词）',
    chips: [
      '异化',
      'Entfremdung',
      '剩余价值',
      '商品拜物教',
      '历史唯物主义',
      '意识形态',
      '晚年马克思',
      '一般智力',
    ],
  },
  {
    title: '§ 经典著作、核心书信与流亡地',
    chips: [
      '资本论',
      '1844手稿',
      'Grundrisse',
      '致魏德迈',
      '致库格曼',
      '查苏利奇',
      '阿尔及尔',
      '布鲁塞尔',
    ],
  },
];

export function CommandSearch() {
  const { searchOpen, dataset } = useAtlasStore();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const engine = useMemo(() => (dataset ? new AtlasSearchEngine(dataset) : null), [dataset]);

  const hits: AtlasSearchHit[] = useMemo(() => {
    if (!engine || !query.trim()) return [];
    return engine.search(query, 24);
  }, [engine, query]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        atlasStore.setSearchOpen(!atlasStore.getState().searchOpen);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [searchOpen]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!searchOpen) return null;

  function commitHit(hit: AtlasSearchHit) {
    if (hit.entityType === 'work') {
      atlasStore.openFullReader({ kind: 'work', id: hit.id });
    } else if (hit.entityType === 'letter') {
      atlasStore.openFullReader({ kind: 'letter', id: hit.id });
    } else if (hit.entityType === 'concept') {
      atlasStore.openFullReader({ kind: 'concept', id: hit.id });
    } else if (hit.entityType === 'event') {
      atlasStore.focusEventOnMap(hit.id);
      atlasStore.openDossier({ kind: 'event', id: hit.id });
    } else {
      atlasStore.openDossier({ kind: hit.entityType, id: hit.id });
    }
    setQuery('');
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      atlasStore.setSearchOpen(false);
    } else if (e.key === 'ArrowDown' && hits.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % hits.length);
    } else if (e.key === 'ArrowUp' && hits.length > 0) {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + hits.length) % hits.length);
    } else if (e.key === 'Enter' && hits[activeIdx]) {
      e.preventDefault();
      commitHit(hits[activeIdx]);
    }
  }

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全局跨语种知识库检索"
      onClick={(e) => {
        if (e.target === e.currentTarget) atlasStore.setSearchOpen(false);
      }}
    >
      <div class="command-palette" onKeyDown={handleKeyDown}>
        <div class="command-input-row">
          <Search
            size={17}
            strokeWidth={1.6}
            style={{ color: 'var(--accent-marx)', flexShrink: 0 }}
          />
          <input
            ref={inputRef}
            class="command-input"
            type="search"
            value={query}
            placeholder="搜人物、著作、书信、概念、原典直引或德/英/法原词（如 Entfremdung / 魏德迈）…"
            onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          />
          <button
            type="button"
            class="dossier-close-btn"
            aria-label="关闭搜索"
            onClick={() => atlasStore.setSearchOpen(false)}
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        <div class="command-body">
          {!query.trim() ? (
            <>
              <div
                style={{
                  padding: '4px 18px 8px',
                  fontSize: '12px',
                  color: 'var(--ink-muted)',
                  fontStyle: 'italic',
                }}
              >
                支持中 / 德 / 英 / 法跨语种检索 7 大实体（45 人物 · 23 著作 · 10 书信 · 32 事件 · 14
                概念 · 15 地点 · 93 主张与 146 条原典直引）
              </div>
              {EXPLORE_GROUPS.map((g) => (
                <div key={g.title}>
                  <div class="command-section-head">{g.title}</div>
                  <div class="command-explore-chips">
                    {g.chips.map((c) => (
                      <button
                        key={c}
                        type="button"
                        class="dossier-link-chip"
                        onClick={() => {
                          setQuery(c);
                          inputRef.current?.focus();
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : hits.length === 0 ? (
            <div style={{ padding: '32px 18px', textAlign: 'center', color: 'var(--ink-muted)' }}>
              未找到与「{query}」匹配的考证条目，可尝试人名、书信收件人、德文原词或年份（如 1844 /
              1867 / 1881）。
            </div>
          ) : (
            hits.map((h, idx) => {
              const meta = TYPE_META[h.entityType];
              return (
                <button
                  key={`${h.entityType}:${h.id}`}
                  type="button"
                  class="command-result-row"
                  data-active={idx === activeIdx ? 'true' : 'false'}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => commitHit(h)}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'baseline', gap: '10px', minWidth: 0 }}
                  >
                    <span class="command-type-tag" style={{ background: meta.color }}>
                      {meta.label}
                    </span>
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '14px',
                        color: 'var(--ink-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {h.title}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--ink-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {h.subtitle}
                    </span>
                  </div>
                  {h.year !== undefined && (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        color: 'var(--ink-muted)',
                        flexShrink: 0,
                      }}
                    >
                      {h.year < 0 ? `前${Math.abs(h.year)}` : h.year}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
