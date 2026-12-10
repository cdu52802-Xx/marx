// Marx Atlas v3 · 专题 4「典籍、书信与概念精读库」（Critical Edition Library）
// 三联书架：原典著作 (23) | 关键书信 (10) | 核心概念与百年回响 (14 + 45 后来者旁注)
// 沿用全站最高赞的杂志级精读排版，底部时间轴自动隐藏释放 100% 垂直阅读空间

import { useMemo, useState } from 'preact/hooks';
import { BookOpen, Compass, ExternalLink, Mail, MapPin, Search, Sparkles } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../../state/store.ts';
import { PrimaryQuoteCard } from '../../shell/PrimaryQuoteCard.tsx';
import { CitationList, formatCitationBadge } from '../../shell/DossierDrawer.tsx';
import {
  CONCEPT_DOMAIN_LABELS,
  type Concept,
  type Letter,
  type LibraryShelf,
  type Work,
} from '../../types/atlas.ts';

function WorkArticle({ work }: { work: Work }) {
  const { index } = useAtlasStore();
  if (!index) return null;

  const place = index.places.get(work.place_id);
  const era = index.eras.get(work.era_id);
  const authors = work.author_ids
    .map((id) => index.persons.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const concepts = work.concept_ids
    .map((id) => index.concepts.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <article class="compendium-article" data-reader-kind="work" data-reader-id={work.id}>
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          paddingBottom: '18px',
          marginBottom: '18px',
          borderBottom: '1px solid var(--brass-hairline)',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--entity-work)',
              letterSpacing: '0.08em',
            }}
          >
            EX LIBRIS · 原典著作精读 · {work.mega_ref} · 写作 {work.written_period} · 首刊{' '}
            {work.pub_year}
            {work.posthumous ? '（遗稿出版）' : ''}
          </div>

          <h2
            style={{
              margin: '8px 0 6px',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 3vw, 36px)',
              lineHeight: 1.2,
              color: 'var(--ink-primary)',
            }}
          >
            {work.name_zh}
          </h2>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '17.5px',
              color: 'var(--ink-muted)',
            }}
          >
            {work.name_orig}
          </div>
        </div>

        {/* 19 世纪精装古籍藏书票徽章 */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            width: '92px',
            padding: '10px 8px',
            textAlign: 'center',
            border: '1.5px double var(--brass-antique)',
            background: '#faf5ea',
            borderRadius: '4px',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.14em',
              color: 'var(--brass-antique)',
            }}
          >
            CRITICAL ED.
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '24px',
              fontWeight: 700,
              lineHeight: 1.15,
              color: 'var(--entity-work)',
              margin: '2px 0',
            }}
          >
            {work.written_year}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9.5px',
              color: 'var(--ink-muted)',
              borderTop: '1px solid var(--brass-hairline)',
              paddingTop: '3px',
            }}
          >
            {work.mega_ref.split(',')[0]}
          </div>
        </div>
      </header>

      {/* 著者 / 写作地 / 时期快捷跳转条 */}
      <div class="dossier-actions-row" style={{ marginBottom: '20px' }}>
        {authors.map((a) => (
          <button
            key={a.id}
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openFullReader({ kind: 'person', id: a.id })}
          >
            著者：{a.name_zh} ↗
          </button>
        ))}
        {place && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => {
              atlasStore.jumpToEntityInLens(place.id, 'chronicle-atlas');
              atlasStore.openDossier({ kind: 'place', id: place.id });
            }}
          >
            <MapPin size={13} />
            写作地：{place.name_zh}
          </button>
        )}
        {era && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px 10px',
              background: 'var(--bg-chrome)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: era.color,
            }}
          >
            {era.name_zh} ({era.year_start}–{era.year_end})
          </span>
        )}
      </div>

      {/* 原典直引区块 */}
      <div class="dossier-section-head">一、原典直引（中译与原文对照）</div>
      {work.primary_quotes.map((q, idx) => (
        <PrimaryQuoteCard
          key={idx}
          quote={q}
          accentColor="var(--entity-work)"
          label={`原典直引 ${work.primary_quotes.length > 1 ? `#${idx + 1}` : ''}`.trim()}
        />
      ))}

      {/* 写作历史语境 & MEGA² 版本流传 */}
      <div class="dossier-section-head">二、写作语境与 MEGA² 版本流传考据</div>
      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 历史写作背景</div>
        <p class="dossier-paragraph" style={{ fontSize: '14.5px', marginBottom: '10px' }}>
          {work.writing_context}
        </p>
        <div class="editorial-note-kicker" style={{ marginTop: '10px' }}>
          版本学与文本流传（MEGA² / MECW）
        </div>
        <p
          class="dossier-paragraph"
          style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: 0 }}
        >
          {work.mega_history}
        </p>
      </div>

      {/* 全书结构导读 */}
      <div class="dossier-section-head">
        三、全书核心结构导读 ({work.structure_outline.length} 节)
      </div>
      <div class="work-outline-list">
        {work.structure_outline.map((sec, idx) => (
          <div key={idx} class="work-outline-card">
            <div
              style={{
                fontWeight: 700,
                fontSize: '14px',
                color: 'var(--entity-work)',
                marginBottom: '5px',
              }}
            >
              {sec.part}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '13.5px',
                lineHeight: 1.66,
                color: 'var(--ink-primary)',
              }}
            >
              {sec.focus}
            </p>
          </div>
        ))}
      </div>

      {/* 核心理论突破 */}
      <div class="dossier-section-head">四、核心理论突破</div>
      <ul class="dossier-bullet-list" style={{ fontSize: '14.5px', lineHeight: 1.78 }}>
        {work.key_breakthroughs.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>

      {/* 学界争议 */}
      <div class="dossier-section-head">五、国际学界代表性诠释争议</div>
      {work.scholarly_debates.map((sd, idx) => (
        <div key={idx} class="scholarly-debate-card">
          <div
            style={{
              fontWeight: 700,
              fontSize: '14.5px',
              color: 'var(--entity-person)',
              marginBottom: '5px',
            }}
          >
            {sd.title}
          </div>
          <p
            style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.72, color: 'var(--ink-primary)' }}
          >
            {sd.positions}
          </p>
        </div>
      ))}

      {concepts.length > 0 && (
        <>
          <div class="dossier-section-head">六、奠基与关联的核心概念</div>
          <div class="dossier-chip-list">
            {concepts.map((c) => (
              <button
                key={c.id}
                type="button"
                class="dossier-link-chip"
                onClick={() => atlasStore.setActiveConcept(c.id)}
              >
                <span
                  class="filter-dot"
                  style={{ background: 'var(--entity-concept)', width: '7px', height: '7px' }}
                />
                <span>{c.name_zh}</span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10.5px',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {c.name_orig}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <CitationList urls={work.citation_urls} />
    </article>
  );
}

function LetterArticle({ letter }: { letter: Letter }) {
  const { index } = useAtlasStore();
  if (!index) return null;

  const place = index.places.get(letter.place_id);
  const recipient = letter.recipient_id ? index.persons.get(letter.recipient_id) : undefined;
  const works = letter.related_work_ids
    .map((id) => index.works.get(id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));
  const concepts = letter.concept_ids
    .map((id) => index.concepts.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <article class="compendium-article" data-reader-kind="letter" data-reader-id={letter.id}>
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          paddingBottom: '18px',
          marginBottom: '16px',
          borderBottom: '1px solid var(--brass-hairline)',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--entity-letter)',
              letterSpacing: '0.08em',
            }}
          >
            EPISTOLARY ARCHIVE · 里程碑书信 · {letter.date_label} · {letter.mega_ref}
          </div>

          <h2
            style={{
              margin: '8px 0 6px',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 3vw, 35px)',
              lineHeight: 1.22,
              color: 'var(--ink-primary)',
            }}
          >
            {letter.name_zh}
          </h2>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '17px',
              color: 'var(--ink-muted)',
            }}
          >
            {letter.name_orig}
          </div>
        </div>

        {/* 19 世纪欧洲双环朱砂邮戳印记 */}
        <svg
          viewBox="0 0 96 96"
          aria-hidden="true"
          style={{
            width: '86px',
            height: '86px',
            flexShrink: 0,
            transform: 'rotate(-8deg)',
            opacity: 0.85,
          }}
        >
          <circle cx="48" cy="48" r="44" fill="none" stroke="#9e2a2f" stroke-width="1.6" />
          <circle
            cx="48"
            cy="48"
            r="38"
            fill="none"
            stroke="#9e2a2f"
            stroke-width="0.9"
            stroke-dasharray="2.5 2.5"
          />
          <line x1="12" y1="36" x2="84" y2="36" stroke="#9e2a2f" stroke-width="0.8" />
          <line x1="12" y1="60" x2="84" y2="60" stroke="#9e2a2f" stroke-width="0.8" />
          <text
            x="48"
            y="29"
            text-anchor="middle"
            font-family="var(--font-mono)"
            font-size="8"
            font-weight="600"
            fill="#9e2a2f"
            letter-spacing="0.08em"
          >
            {place?.name_zh ?? 'EUROPE'}
          </text>
          <text
            x="48"
            y="53"
            text-anchor="middle"
            font-family="var(--font-display)"
            font-size="18"
            font-weight="700"
            fill="#9e2a2f"
          >
            {letter.year}
          </text>
          <text
            x="48"
            y="72"
            text-anchor="middle"
            font-family="var(--font-mono)"
            font-size="7.2"
            fill="#9e2a2f"
            letter-spacing="0.06em"
          >
            POSTMARK
          </text>
        </svg>
      </header>

      <div class="dossier-meta-bar" style={{ marginTop: 0 }}>
        <span>发信人：卡尔·马克思</span>
        <span>·</span>
        <span>
          收信人：{letter.recipient_name_zh} ({letter.recipient_name_orig})
        </span>
        {place && (
          <>
            <span>·</span>
            <span>发信地：{place.name_zh}</span>
          </>
        )}
      </div>

      <div class="dossier-actions-row">
        {recipient && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openFullReader({ kind: 'person', id: recipient.id })}
          >
            收信人全传：{recipient.name_zh} ↗
          </button>
        )}
        {place && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => {
              atlasStore.jumpToEntityInLens(place.id, 'chronicle-atlas');
              atlasStore.openDossier({ kind: 'place', id: place.id });
            }}
          >
            <Compass size={13} />
            在西欧地图定位：{place.name_zh} ({letter.year})
          </button>
        )}
      </div>

      {/* 核心书信原典直引 */}
      <div class="dossier-section-head">一、书信核心原典直引</div>
      <PrimaryQuoteCard
        quote={letter.primary_quote}
        accentColor="var(--entity-letter)"
        label="书信原典直引"
      />

      {/* 学者导读 */}
      <div class="dossier-section-head">二、写作历史语境与思想史转折意义</div>
      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 通信历史背景</div>
        <p class="dossier-paragraph" style={{ fontSize: '14.5px', marginBottom: '12px' }}>
          {letter.historical_context}
        </p>
        <div class="editorial-note-kicker">思想史转折意义</div>
        <p class="dossier-paragraph" style={{ fontSize: '14.5px', marginBottom: 0 }}>
          {letter.theoretical_significance}
        </p>
      </div>

      {(works.length > 0 || concepts.length > 0) && (
        <>
          <div class="dossier-section-head">三、关联经典原典与核心概念</div>
          <div class="dossier-chip-list">
            {works.map((w) => (
              <button
                key={w.id}
                type="button"
                class="dossier-link-chip"
                onClick={() => atlasStore.setActiveWork(w.id)}
              >
                <span
                  class="filter-dot"
                  style={{ background: 'var(--entity-work)', width: '7px', height: '7px' }}
                />
                <span>{w.name_zh}</span>
              </button>
            ))}
            {concepts.map((c) => (
              <button
                key={c.id}
                type="button"
                class="dossier-link-chip"
                onClick={() => atlasStore.setActiveConcept(c.id)}
              >
                <span
                  class="filter-dot"
                  style={{ background: 'var(--entity-concept)', width: '7px', height: '7px' }}
                />
                <span>{c.name_zh}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <CitationList urls={letter.citation_urls} />
    </article>
  );
}

function ConceptArticle({ concept }: { concept: Concept }) {
  const { index } = useAtlasStore();
  if (!index) return null;

  const originWork = index.works.get(concept.proposed_work_id);

  return (
    <article class="compendium-article" data-reader-kind="concept" data-reader-id={concept.id}>
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
          paddingBottom: '18px',
          marginBottom: '18px',
          borderBottom: '1px solid var(--brass-hairline)',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--entity-concept)',
              letterSpacing: '0.08em',
            }}
          >
            LEXICON · 核心概念词条 · {CONCEPT_DOMAIN_LABELS[concept.domain]} · 首提于{' '}
            {concept.proposed_year}
          </div>

          <h2
            style={{
              margin: '8px 0 6px',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(30px, 3.2vw, 38px)',
              lineHeight: 1.18,
              color: 'var(--ink-primary)',
            }}
          >
            {concept.name_zh}
          </h2>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '19px',
              color: 'var(--ink-muted)',
            }}
          >
            {concept.name_orig}
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            padding: '8px 14px',
            border: '1px solid rgba(46, 99, 73, 0.35)',
            borderTop: '2.5px solid var(--entity-concept)',
            background: '#f5f8f5',
            borderRadius: '4px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9.5px',
              color: 'var(--entity-concept)',
              letterSpacing: '0.1em',
            }}
          >
            百年回响
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--entity-concept)',
            }}
          >
            {concept.successor_notes.length} 家
          </div>
        </div>
      </header>

      {originWork && (
        <div class="dossier-actions-row">
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.setActiveWork(originWork.id)}
          >
            <BookOpen size={13} />
            奠基著作：{originWork.name_zh} ({originWork.written_year})
          </button>
        </div>
      )}

      {/* 原典直引 */}
      <div class="dossier-section-head">一、原典经典直引</div>
      {concept.primary_quotes.map((q, idx) => (
        <PrimaryQuoteCard
          key={idx}
          quote={q}
          accentColor="var(--entity-concept)"
          label="概念原典直引"
        />
      ))}

      {/* 学者导读 + 语源考辨 */}
      <div class="dossier-section-head">二、学者界定与 MEGA² 术语考辨</div>
      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 核心界定</div>
        <p class="dossier-paragraph" style={{ fontSize: '15px', marginBottom: '10px' }}>
          {concept.definition_plain}
        </p>
        <div class="editorial-note-kicker">文献学与术语纠偏</div>
        <p
          class="dossier-paragraph"
          style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: 0 }}
        >
          {concept.philology_note}
        </p>
      </div>

      {/* 马克思内部演化 */}
      <div class="dossier-section-head">三、马克思思想内部的演进轨迹</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
        {concept.evolution_stages.map((st, idx) => {
          const w = st.work_id ? index.works.get(st.work_id) : undefined;
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '14px',
                padding: '10px 14px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--rule-hairline)',
                borderLeft: '3px solid var(--accent-marx)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--accent-marx)',
                  flexShrink: 0,
                }}
              >
                {st.year}
              </span>
              <div style={{ fontSize: '14px', lineHeight: 1.65 }}>
                <div>{st.stage}</div>
                {w && (
                  <button
                    type="button"
                    class="dossier-link-chip"
                    style={{ marginTop: '6px' }}
                    onClick={() => atlasStore.setActiveWork(w.id)}
                  >
                    精读：{w.name_zh}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 学界争鸣 */}
      <div class="dossier-section-head">四、学界诠释争鸣焦点</div>
      {concept.scholarly_debates.map((sd, idx) => (
        <div key={idx} class="scholarly-debate-card">
          <div
            style={{
              fontWeight: 700,
              fontSize: '14.5px',
              color: 'var(--entity-person)',
              marginBottom: '5px',
            }}
          >
            {sd.title}
          </div>
          <p
            style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.72, color: 'var(--ink-primary)' }}
          >
            {sd.positions}
          </p>
        </div>
      ))}

      {/* 百年回响：后来者旁注卡片网格 */}
      <div class="dossier-section-head">
        五、百年回响 · 20–21 世纪后来者发展 ({concept.successor_notes.length})
      </div>
      <div class="successor-grid">
        {concept.successor_notes.map((sn) => (
          <div key={`${sn.person_id}-${sn.year}`} class="successor-feature-card">
            <div class="dossier-successor-head">
              <button
                type="button"
                class="dossier-successor-name"
                style={{ fontSize: '15px' }}
                onClick={() => atlasStore.openFullReader({ kind: 'person', id: sn.person_id })}
              >
                {sn.successor_name_zh}
              </button>
              <span class="dossier-successor-year">{sn.year}</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontSize: '12px',
                color: 'var(--ink-muted)',
              }}
            >
              {sn.successor_name_orig} · {sn.source_work}
            </div>
            <div
              style={{
                display: 'inline-block',
                margin: '7px 0',
                padding: '2px 8px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--rule-hairline)',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--entity-concept)',
              }}
            >
              {sn.key_concept}
            </div>
            <p class="dossier-paragraph" style={{ fontSize: '13.5px', marginBottom: '10px' }}>
              {sn.note_text}
            </p>
            <div>
              {sn.citation_urls.map((u) => (
                <a key={u} class="citation-link" href={u} target="_blank" rel="noopener noreferrer">
                  <span>{formatCitationBadge(u)}</span>
                  <ExternalLink size={10} />
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CitationList urls={concept.citation_urls} />
    </article>
  );
}

export function LibraryView() {
  const { dataset, libraryShelf, activeWorkId, activeLetterId, activeConceptId } = useAtlasStore();
  const [filterText, setFilterText] = useState('');

  const q = filterText.trim().toLowerCase();

  const filteredWorks = useMemo(() => {
    if (!dataset) return [];
    if (!q) return dataset.works;
    return dataset.works.filter(
      (w) =>
        w.name_zh.toLowerCase().includes(q) ||
        w.name_orig.toLowerCase().includes(q) ||
        String(w.written_year).includes(q) ||
        w.aliases.some((a) => a.toLowerCase().includes(q)),
    );
  }, [dataset, q]);

  const filteredLetters = useMemo(() => {
    if (!dataset) return [];
    if (!q) return dataset.letters;
    return dataset.letters.filter(
      (lt) =>
        lt.name_zh.toLowerCase().includes(q) ||
        lt.recipient_name_zh.toLowerCase().includes(q) ||
        lt.date_label.includes(q) ||
        lt.aliases.some((a) => a.toLowerCase().includes(q)),
    );
  }, [dataset, q]);

  const filteredConcepts = useMemo(() => {
    if (!dataset) return [];
    if (!q) return dataset.concepts;
    return dataset.concepts.filter(
      (c) =>
        c.name_zh.toLowerCase().includes(q) ||
        c.name_orig.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)),
    );
  }, [dataset, q]);

  if (!dataset) return null;

  const activeWork = dataset.works.find((w) => w.id === activeWorkId) ?? dataset.works[0];
  const activeLetter = dataset.letters.find((lt) => lt.id === activeLetterId) ?? dataset.letters[0];
  const activeConcept =
    dataset.concepts.find((c) => c.id === activeConceptId) ?? dataset.concepts[0];

  const SHELVES: Array<{
    id: LibraryShelf;
    label: string;
    count: number;
    icon: typeof BookOpen;
    color: string;
  }> = [
    {
      id: 'works',
      label: '原典著作',
      count: dataset.works.length,
      icon: BookOpen,
      color: 'var(--entity-work)',
    },
    {
      id: 'letters',
      label: '关键书信',
      count: dataset.letters.length,
      icon: Mail,
      color: 'var(--entity-letter)',
    },
    {
      id: 'concepts',
      label: '核心概念',
      count: dataset.concepts.length,
      icon: Sparkles,
      color: 'var(--entity-concept)',
    },
  ];

  return (
    <section
      class="lens-stage compendium-layout"
      data-lens="library"
      data-shelf={libraryShelf}
      aria-label="典籍、书信与概念精读库"
    >
      {/* 左栏 · 三联典籍书架目录 */}
      <aside class="compendium-index" aria-label="典籍精读目录">
        <div class="library-shelf-tabs" role="tablist" aria-label="选择精读馆藏分类">
          {SHELVES.map(({ id, label, count, icon: Icon, color }) => {
            const isActive = libraryShelf === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                data-shelf-tab={id}
                aria-selected={isActive ? 'true' : 'false'}
                class={`library-shelf-tab${isActive ? ' active' : ''}`}
                style={isActive ? { color, borderBottomColor: color } : undefined}
                onClick={() => {
                  atlasStore.setLibraryShelf(id);
                  setFilterText('');
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Icon size={13} strokeWidth={1.7} />
                  <span>{label}</span>
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', opacity: 0.78 }}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* 目录内快速筛选框 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            borderBottom: '1px solid var(--rule-hairline)',
            background: 'var(--bg-canvas)',
          }}
        >
          <Search size={13} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
          <input
            type="search"
            value={filterText}
            placeholder={
              libraryShelf === 'works'
                ? '筛选 23 部原典著作…'
                : libraryShelf === 'letters'
                  ? '筛选 10 封核心书信…'
                  : '筛选 14 个核心概念…'
            }
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              fontFamily: 'var(--font-serif)',
              fontSize: '13px',
              color: 'var(--ink-primary)',
            }}
            onInput={(e) => setFilterText((e.target as HTMLInputElement).value)}
          />
        </div>

        {/* 书架条目列表 */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {libraryShelf === 'works' &&
            filteredWorks.map((w) => {
              const isActive = activeWork?.id === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  class={`compendium-card${isActive ? ' active' : ''}`}
                  style={isActive ? { borderLeftColor: 'var(--entity-work)' } : undefined}
                  onClick={() => atlasStore.setActiveWork(w.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span
                      style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--ink-primary)' }}
                    >
                      {w.name_zh}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10.5px',
                        color: 'var(--entity-work)',
                        flexShrink: 0,
                      }}
                    >
                      {w.written_year}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: '3px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10.5px',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {w.mega_ref} · {w.primary_quotes.length} 条直引 · {w.structure_outline.length}{' '}
                    节导读
                  </div>
                </button>
              );
            })}

          {libraryShelf === 'letters' &&
            filteredLetters.map((lt) => {
              const isActive = activeLetter?.id === lt.id;
              return (
                <button
                  key={lt.id}
                  type="button"
                  class={`compendium-card${isActive ? ' active' : ''}`}
                  style={isActive ? { borderLeftColor: 'var(--entity-letter)' } : undefined}
                  onClick={() => atlasStore.setActiveLetter(lt.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span
                      style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--ink-primary)' }}
                    >
                      {lt.name_zh}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: '3px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10.5px',
                      color: 'var(--entity-letter)',
                    }}
                  >
                    <span>{lt.date_label}</span>
                    <span style={{ color: 'var(--ink-muted)' }}>致 {lt.recipient_name_zh}</span>
                  </div>
                </button>
              );
            })}

          {libraryShelf === 'concepts' &&
            filteredConcepts.map((c) => {
              const isActive = activeConcept?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  class={`compendium-card${isActive ? ' active' : ''}`}
                  style={isActive ? { borderLeftColor: 'var(--entity-concept)' } : undefined}
                  onClick={() => atlasStore.setActiveConcept(c.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <span
                      style={{ fontWeight: 700, fontSize: '14px', color: 'var(--ink-primary)' }}
                    >
                      {c.name_zh}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10.5px',
                        color: 'var(--entity-concept)',
                        flexShrink: 0,
                      }}
                    >
                      {c.proposed_year}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: '2px',
                      fontFamily: 'var(--font-display)',
                      fontStyle: 'italic',
                      fontSize: '12px',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {c.name_orig}
                  </div>
                  <div
                    style={{
                      marginTop: '3px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {CONCEPT_DOMAIN_LABELS[c.domain]} · {c.successor_notes.length} 位后来者旁注
                  </div>
                </button>
              );
            })}
        </div>
      </aside>

      {/* 右栏 · 典籍精读正文区 */}
      <div class="compendium-reader">
        {libraryShelf === 'works' && activeWork && <WorkArticle work={activeWork} />}
        {libraryShelf === 'letters' && activeLetter && <LetterArticle letter={activeLetter} />}
        {libraryShelf === 'concepts' && activeConcept && <ConceptArticle concept={activeConcept} />}
      </div>
    </section>
  );
}
