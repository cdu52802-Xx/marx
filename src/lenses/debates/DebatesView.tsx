// Marx Atlas v3.5 · 专题 3「大英图书馆精读厅 · 五大思想交锋剧场」
// 左侧 288px 编号剧场目录 × 右侧不对称博物馆展览 Hero（超大宋体标题 + 定制铜版蚀刻画）
// 下方双栏原典正反对垒卡（普鲁士蓝论敌 vs 威尼斯朱砂红马克思 + 超大装饰引号 + 黄铜转折条）
// 支持一键切换保留的 45° 共线谱系海报视图

import { BookOpen, GitBranch, Sparkles } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../../state/store.ts';
import { PrimaryQuoteCard } from '../../shell/PrimaryQuoteCard.tsx';
import { DebatesPosterCanvas } from './DebatesPosterCanvas.tsx';
import { DebateEtchingPlate } from './DebateEtchingPlate.tsx';
import { DEBATE_STANCE_LABELS, type DebateStance } from '../../types/atlas.ts';

const STANCE_COLOR: Record<DebateStance, string> = {
  critique_surpass: '#b52b32',
  critical_inherit: '#2e6349',
  political_rupture: '#8c1e24',
  successor_debate: '#1e3a5f',
};

const DEBATE_LATIN_SUB: Record<string, string> = {
  'debate-01-hegel-young-hegelians': 'Critique of Hegelian Idealism & Young Hegelians',
  'debate-02-proudhon-utopians': 'Poverty of Philosophy & Scientific Socialism',
  'debate-03-classical-political-economy': 'Anatomy of Classical Political Economy · Das Kapital',
  'debate-04-first-international-germany': 'The First International, Commune & State Theory',
  'debate-05-century-debates': 'A Century of Echoes · 20th–21st Century Marxism',
};

export function DebatesView() {
  const { dataset, index, activeDebateId, debateViewMode } = useAtlasStore();
  if (!dataset || !index) return null;

  if (debateViewMode === 'poster') {
    return <DebatesPosterCanvas />;
  }

  const activeDebate = dataset.debates.find((d) => d.id === activeDebateId) ?? dataset.debates[0];
  if (!activeDebate) return null;

  const participants = activeDebate.participant_ids
    .map((id) => index.persons.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section
      class="lens-stage debate-gallery-layout"
      data-lens="debates"
      data-debate-mode="theatre"
      aria-label="五大思想交锋剧场"
    >
      {/* 左栏 · 五大交锋剧场博物馆索引轨 */}
      <aside class="debate-rail" aria-label="选择一场思想大交锋">
        <div class="debate-rail-header">
          <span class="debate-rail-kicker">专题剧场 · 五大思想交锋</span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              color: 'var(--brass-antique)',
            }}
          >
            {dataset.debates.reduce((acc, d) => acc + d.exchanges.length, 0)} 组对垒
          </span>
        </div>

        <div role="tablist" aria-label="五大思想交锋目录" style={{ flex: 1 }}>
          {dataset.debates.map((d) => {
            const isActive = d.id === activeDebate.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={isActive ? 'true' : 'false'}
                class={`debate-rail-item${isActive ? ' active' : ''}`}
                onClick={() => atlasStore.setActiveDebate(d.id)}
              >
                <span class="debate-rail-num">{String(d.order).padStart(2, '0')}</span>
                <div style={{ minWidth: 0 }}>
                  <div class="debate-rail-title">
                    {d.short_label.replace(/^交锋\s*[IVX]+\s*·\s*/, '')}
                  </div>
                  <div class="debate-rail-sub">
                    {d.period_label} · {d.exchanges.length} 组原典正反对照
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* 固定右上角统一视图模式切换（与 45° 海报模式保持像素级完全同位，绝不跳动） */}
      <div class="debate-mode-switch debate-mode-pinned" role="group" aria-label="交锋视图模式">
        <button type="button" class="debate-mode-btn active" aria-pressed="true">
          <BookOpen size={12} />
          <span>五大交锋剧场</span>
        </button>
        <button
          type="button"
          class="debate-mode-btn"
          onClick={() => atlasStore.setDebateViewMode('poster')}
        >
          <GitBranch size={12} />
          <span>45° 谱系海报</span>
        </button>
      </div>

      {/* 右栏 · 大英图书馆精读正文舞台（100% 垂直阅读空间，无时间轴占位） */}
      <div class="debate-stage-scroll">
        <div class="debate-stage-inner">
          {/* 不对称博物馆展览 Hero：左超大标题 × 右 19 世纪铜版蚀刻画 */}
          <header class="debate-editorial-hero">
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                  color: 'var(--accent-marx)',
                  marginBottom: '8px',
                }}
              >
                EXHIBITION {String(activeDebate.order).padStart(2, '0')} / {dataset.debates.length}{' '}
                · {activeDebate.period_label}
              </div>

              <h2 class="debate-hero-title">{activeDebate.title_zh}</h2>

              <div class="debate-hero-latin">
                {activeDebate.period_label} ·{' '}
                {DEBATE_LATIN_SUB[activeDebate.id] ?? activeDebate.subtitle_zh}
              </div>

              <p
                style={{
                  margin: '0 0 14px',
                  fontSize: '14.5px',
                  lineHeight: 1.78,
                  color: 'var(--ink-secondary)',
                }}
              >
                {activeDebate.overview}
              </p>

              <div
                style={{
                  padding: '10px 14px',
                  marginBottom: '14px',
                  background: '#f5efe4',
                  borderLeft: '3px solid var(--brass-antique)',
                  fontSize: '13.5px',
                  lineHeight: 1.65,
                  color: 'var(--ink-primary)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-ui)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#7d5c27',
                    marginRight: '8px',
                  }}
                >
                  核心交锋命题
                </span>
                {activeDebate.core_question}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                {participants.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    class="dossier-link-chip"
                    onClick={() => atlasStore.openDossier({ kind: 'person', id: p.id })}
                  >
                    <span
                      class="filter-dot"
                      style={{
                        background:
                          p.id === 'person-marx' ? 'var(--accent-marx)' : 'var(--entity-person)',
                        width: '7px',
                        height: '7px',
                      }}
                    />
                    <span>{p.name_zh}</span>
                  </button>
                ))}
              </div>
            </div>

            <DebateEtchingPlate debateId={activeDebate.id} title={activeDebate.title_zh} />
          </header>

          {/* 双栏原典正反对垒卡片组 */}
          {activeDebate.exchanges.map((ex, idx) => {
            const opp = index.persons.get(ex.opponent_person_id);
            const rep = index.persons.get(ex.reply_person_id);
            const stanceColor = STANCE_COLOR[ex.stance];
            const relatedWorks = ex.related_work_ids
              .map((id) => index.works.get(id))
              .filter((w): w is NonNullable<typeof w> => Boolean(w));
            const relatedConcepts = ex.related_concept_ids
              .map((id) => index.concepts.get(id))
              .filter((c): c is NonNullable<typeof c> => Boolean(c));

            return (
              <article key={ex.id} class="confrontation-card" data-exchange-id={ex.id}>
                <div class="confrontation-head">
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: '#7d5c27',
                      }}
                    >
                      交锋焦点 {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-display)',
                        fontSize: '20px',
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {ex.proposition_zh}
                    </h3>
                  </div>

                  <span
                    class="confrontation-stance-pill"
                    style={{ background: stanceColor, borderRadius: '999px', padding: '3px 11px' }}
                  >
                    {DEBATE_STANCE_LABELS[ex.stance]}
                  </span>
                </div>

                {/* 左栏普鲁士蓝论敌 vs 右栏威尼斯朱砂红马克思 */}
                <div class="confrontation-columns">
                  <div class="confrontation-col opponent">
                    <span
                      class="confrontation-quote-glyph"
                      aria-hidden="true"
                      style={{ color: '#1e3a5f' }}
                    >
                      “
                    </span>
                    <div
                      class="confrontation-speaker"
                      style={{
                        marginBottom: '12px',
                        justifyContent: 'flex-start',
                        gap: '10px',
                        paddingRight: '42px',
                      }}
                    >
                      <button
                        type="button"
                        class="confrontation-speaker-pill"
                        style={{ background: '#1e3a5f' }}
                        onClick={() =>
                          opp && atlasStore.openDossier({ kind: 'person', id: opp.id })
                        }
                      >
                        <span>{opp?.name_zh ?? ex.opponent_person_id}</span>
                        {opp?.name_orig && (
                          <span style={{ opacity: 0.78, fontSize: '10.5px', fontWeight: 400 }}>
                            · {opp.name_orig.split(' ').slice(-1)[0]}
                          </span>
                        )}
                      </button>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10.5px',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {ex.stance === 'successor_debate' ? '论战甲方' : '先驱 / 论敌立场'}
                      </span>
                    </div>

                    <p
                      style={{
                        margin: '0 0 12px',
                        fontSize: '13.5px',
                        lineHeight: 1.72,
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      {ex.opponent_position_zh}
                    </p>

                    <PrimaryQuoteCard
                      quote={ex.opponent_quote}
                      compact
                      accentColor="#1e3a5f"
                      label="原典立论"
                    />
                  </div>

                  <div class="confrontation-col reply">
                    <span
                      class="confrontation-quote-glyph"
                      aria-hidden="true"
                      style={{ color: '#b52b32' }}
                    >
                      “
                    </span>
                    <div
                      class="confrontation-speaker"
                      style={{
                        marginBottom: '12px',
                        justifyContent: 'flex-start',
                        gap: '10px',
                        paddingRight: '42px',
                      }}
                    >
                      <button
                        type="button"
                        class="confrontation-speaker-pill"
                        style={{ background: '#b52b32' }}
                        onClick={() =>
                          rep && atlasStore.openDossier({ kind: 'person', id: rep.id })
                        }
                      >
                        <span>{rep?.name_zh ?? ex.reply_person_id}</span>
                        {rep?.id === 'person-marx' && (
                          <span style={{ opacity: 0.85, fontSize: '10.5px', fontWeight: 400 }}>
                            · KARL MARX
                          </span>
                        )}
                      </button>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10.5px',
                          color: 'var(--accent-marx)',
                          fontWeight: 600,
                        }}
                      >
                        {rep?.id === 'person-marx' ? '马克思批判回应' : '后继重构回应'}
                      </span>
                    </div>

                    <p
                      style={{
                        margin: '0 0 12px',
                        fontSize: '13.5px',
                        lineHeight: 1.72,
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {ex.reply_position_zh}
                    </p>

                    <PrimaryQuoteCard
                      quote={ex.reply_quote}
                      compact
                      accentColor="#b52b32"
                      label={rep?.id === 'person-marx' ? '马克思原典直引' : '后继原典回应'}
                    />
                  </div>
                </div>

                {/* 底部黄铜饰线核心理论转折条 */}
                <div class="confrontation-foot">
                  <div
                    style={{ fontSize: '13.5px', lineHeight: 1.72, color: 'var(--ink-primary)' }}
                  >
                    <span class="synthesis-badge">
                      <Sparkles size={11} />
                      核心理论转折
                    </span>
                    {ex.paradigm_shift_note}
                  </div>

                  <div class="dossier-chip-list">
                    {relatedWorks.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        class="dossier-link-chip"
                        onClick={() => atlasStore.openFullReader({ kind: 'work', id: w.id })}
                      >
                        <span
                          class="filter-dot"
                          style={{ background: 'var(--entity-work)', width: '7px', height: '7px' }}
                        />
                        <span>精读著作：{w.name_zh}</span>
                      </button>
                    ))}
                    {relatedConcepts.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        class="dossier-link-chip"
                        onClick={() => atlasStore.openFullReader({ kind: 'concept', id: c.id })}
                      >
                        <span
                          class="filter-dot"
                          style={{
                            background: 'var(--entity-concept)',
                            width: '7px',
                            height: '7px',
                          }}
                        />
                        <span>概念词条：{c.name_zh}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
