// Marx Atlas v3 · 全幅杂志精读视图（人物全传模式）
// 从任意抽屉点击「展开全幅精读 ↗」进入，采用与镜头 4 同款的 860px 典籍精读栏宽

import { useEffect } from 'preact/hooks';
import { ArrowLeft, BookOpen, Compass, GitBranch, Mail, Sparkles } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';
import { CitationList } from './DossierDrawer.tsx';
import { PrimaryQuoteCard } from './PrimaryQuoteCard.tsx';
import { PERSON_GROUP_LABELS, RELATION_TYPE_LABELS } from '../types/atlas.ts';

export function FullReaderView() {
  const { fullReaderTarget, index, dataset } = useAtlasStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && atlasStore.getState().fullReaderTarget) {
        atlasStore.closeFullReader();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!fullReaderTarget || !index || !dataset || fullReaderTarget.kind !== 'person') return null;
  const person = index.persons.get(fullReaderTarget.id);
  if (!person) return null;

  const works = dataset.works.filter((w) => w.author_ids.includes(person.id));
  const letters = dataset.letters.filter(
    (lt) => lt.sender_id === person.id || lt.recipient_id === person.id,
  );
  const claims = dataset.claims.filter((c) => c.author_id === person.id);
  const events = dataset.events
    .filter((e) => e.participants_ids.includes(person.id))
    .sort((a, b) => a.year - b.year);
  const rels = (index.relationsByNode.get(person.id) ?? []).filter((r) => {
    const otherId = r.source === person.id ? r.target : r.source;
    return index.persons.has(otherId);
  });
  const debates = dataset.debates.filter((d) => d.participant_ids.includes(person.id));

  return (
    <section class="full-reader-overlay" aria-label={`${person.name_zh} 全幅人物精读`}>
      <div class="full-reader-topbar">
        <button type="button" class="dossier-back-btn" onClick={() => atlasStore.closeFullReader()}>
          <ArrowLeft size={14} strokeWidth={1.7} />
          <span>返回上一视图</span>
        </button>

        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            fontSize: '13px',
            color: 'var(--entity-person)',
            fontWeight: 600,
          }}
        >
          § 全幅人物全传 · Biographical Monograph
        </span>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.jumpToEntityInLens(person.id, 'constellation')}
          >
            <Sparkles size={13} strokeWidth={1.6} />
            星图定位
          </button>
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.jumpToEntityInLens(person.id, 'chronicle-atlas')}
          >
            <Compass size={13} strokeWidth={1.6} />
            地图定位
          </button>
        </div>
      </div>

      <div class="full-reader-scroll">
        <article class="full-reader-article">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              flexWrap: 'wrap',
              marginBottom: '20px',
            }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11.5px',
                  color: 'var(--entity-person)',
                  letterSpacing: '0.06em',
                }}
              >
                {PERSON_GROUP_LABELS[person.group]} ·{' '}
                {person.birth_year < 0
                  ? `公元前 ${Math.abs(person.birth_year)}`
                  : person.birth_year}
                –
                {person.death_year === null
                  ? '今'
                  : person.death_year < 0
                    ? `公元前 ${Math.abs(person.death_year)}`
                    : person.death_year}{' '}
                · {person.main_place_label}
              </div>

              <h1
                style={{
                  margin: '8px 0 4px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '40px',
                  lineHeight: 1.18,
                  color: 'var(--ink-primary)',
                }}
              >
                {person.name_zh}
              </h1>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontSize: '19px',
                  color: 'var(--ink-muted)',
                }}
              >
                {person.name_orig}
              </div>
            </div>

            {person.id === 'person-marx' && (
              <div
                style={{
                  width: '122px',
                  height: '122px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--brass-antique)',
                  boxShadow: '0 6px 22px rgba(20, 18, 16, 0.12)',
                  flexShrink: 0,
                  background: '#faf7f0',
                }}
              >
                <img
                  src={`${import.meta.env.BASE_URL}assets/marx-engraving-light.webp`}
                  alt="卡尔·马克思铜版雕刻肖像"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    mixBlendMode: 'multiply',
                  }}
                />
              </div>
            )}
          </div>

          <div class="editorial-note-box" style={{ padding: '16px 20px' }}>
            <div class="editorial-note-kicker">学者导读 · 思想史坐标</div>
            <p style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 600, lineHeight: 1.65 }}>
              {person.role_summary}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '14.5px',
                color: 'var(--ink-secondary)',
                lineHeight: 1.72,
              }}
            >
              与马克思的思想关联：{person.relation_to_marx}
            </p>
          </div>

          <div class="dossier-section-head">一、生平大事与思想演进</div>
          <ul class="dossier-bullet-list" style={{ fontSize: '15px', lineHeight: 1.8 }}>
            {person.bio_event_style.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>

          {claims.some((c) => c.primary_quote) && (
            <>
              <div class="dossier-section-head">二、代表性原典直引</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {claims
                  .filter((c) => c.primary_quote)
                  .slice(0, 6)
                  .map((cl) => (
                    <PrimaryQuoteCard
                      key={cl.id}
                      quote={cl.primary_quote!}
                      accentColor={
                        person.id === 'person-marx' ? 'var(--accent-marx)' : 'var(--entity-person)'
                      }
                      label={`原典直引 · ${cl.year < 0 ? `前${Math.abs(cl.year)}` : cl.year}`}
                    />
                  ))}
              </div>
            </>
          )}

          {works.length > 0 && (
            <>
              <div class="dossier-section-head">三、收入典籍精读库的著作 ({works.length})</div>
              <div class="successor-grid">
                {works.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    class="full-reader-card-btn"
                    onClick={() => atlasStore.openFullReader({ kind: 'work', id: w.id })}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <strong style={{ color: 'var(--entity-work)', fontSize: '14.5px' }}>
                        <BookOpen size={13} style={{ verticalAlign: '-2px', marginRight: '5px' }} />
                        {w.name_zh}
                      </strong>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '11px',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {w.written_year}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: '6px 0 0',
                        fontSize: '13px',
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.6,
                      }}
                    >
                      {w.summary.slice(0, 88)}…
                    </p>
                  </button>
                ))}
              </div>
            </>
          )}

          {letters.length > 0 && (
            <>
              <div class="dossier-section-head">四、相关里程碑书信 ({letters.length})</div>
              <div class="successor-grid">
                {letters.map((lt) => (
                  <button
                    key={lt.id}
                    type="button"
                    class="full-reader-card-btn"
                    style={{ borderTopColor: 'var(--entity-letter)' }}
                    onClick={() => atlasStore.openFullReader({ kind: 'letter', id: lt.id })}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                      <strong style={{ color: 'var(--entity-letter)', fontSize: '14px' }}>
                        <Mail size={13} style={{ verticalAlign: '-2px', marginRight: '5px' }} />
                        {lt.name_zh}
                      </strong>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '11px',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {lt.date_label}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: '6px 0 0',
                        fontSize: '13px',
                        color: 'var(--ink-secondary)',
                        lineHeight: 1.6,
                      }}
                    >
                      {lt.theoretical_significance.slice(0, 82)}…
                    </p>
                  </button>
                ))}
              </div>
            </>
          )}

          {debates.length > 0 && (
            <>
              <div class="dossier-section-head">五、卷入的重大思想交锋 ({debates.length})</div>
              <div class="dossier-chip-list">
                {debates.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    class="dossier-action-btn"
                    onClick={() => {
                      atlasStore.setActiveDebate(d.id);
                      atlasStore.setActiveLens('debates');
                    }}
                  >
                    <GitBranch size={13} strokeWidth={1.6} />
                    <span>{d.title_zh}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {events.length > 0 && (
            <>
              <div class="dossier-section-head">六、亲历历史事件 ({events.length})</div>
              <div class="dossier-chip-list">
                {events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    class="dossier-link-chip"
                    onClick={() => {
                      atlasStore.focusEventOnMap(ev.id);
                      atlasStore.openDossier({ kind: 'event', id: ev.id });
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--entity-event)' }}>
                      {ev.year}
                    </span>
                    <span>{ev.name_zh}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {rels.length > 0 && (
            <>
              <div class="dossier-section-head">七、思想与人际网络 ({rels.length})</div>
              <div class="dossier-chip-list">
                {rels.map((r) => {
                  const otherId = r.source === person.id ? r.target : r.source;
                  const other = index.persons.get(otherId);
                  if (!other) return null;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      class="dossier-link-chip"
                      onClick={() => atlasStore.openFullReader({ kind: 'person', id: other.id })}
                    >
                      <span>{other.name_zh}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10.5px',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {RELATION_TYPE_LABELS[r.type]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <CitationList urls={person.citation_urls} />
        </article>
      </div>
    </section>
  );
}
