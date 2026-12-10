// Marx Atlas v3 · 轻量预览《编辑档案抽屉》（支持全 7 类实体 + 原典直引/学者导读隔离 + 「展开全幅精读 ↗」）

import { useEffect } from 'preact/hooks';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Compass,
  ExternalLink,
  GitBranch,
  Mail,
  MapPin,
  Sparkles,
  X,
} from 'lucide-preact';
import { atlasStore, useAtlasStore, type AtlasIndex } from '../state/store.ts';
import { PrimaryQuoteCard } from './PrimaryQuoteCard.tsx';
import {
  CLAIM_CATEGORY_LABELS,
  CONCEPT_DOMAIN_LABELS,
  EVENT_CATEGORY_LABELS,
  PERSON_GROUP_LABELS,
  RELATION_TYPE_LABELS,
  type Claim,
  type Concept,
  type EntityType,
  type Letter,
  type LifeEvent,
  type Person,
  type Place,
  type Work,
} from '../types/atlas.ts';

export function formatCitationBadge(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('megadigital') || host.includes('mega.bbaw')) return 'MEGA²';
    if (host.includes('plato.stanford.edu')) return 'SEP 斯坦福百科';
    if (host.includes('marxists.org')) {
      return url.includes('/chinese/') ? '中文马克思主义文库' : 'MIA 英文原典';
    }
    if (host.includes('britannica.com')) return 'Britannica';
    if (host.includes('fes.de')) return '特里尔马克思故居';
    return host;
  } catch {
    return '权威文献';
  }
}

export function CitationList({ urls }: { urls: string[] }) {
  if (!urls || urls.length === 0) return null;
  return (
    <div class="dossier-citations">
      <div class="dossier-section-head" style={{ marginTop: 0 }}>
        <span>权威原典与学术引文</span>
      </div>
      <div>
        {urls.map((u) => (
          <a key={u} class="citation-link" href={u} target="_blank" rel="noopener noreferrer">
            <span>{formatCitationBadge(u)}</span>
            <ExternalLink size={11} strokeWidth={1.6} />
          </a>
        ))}
      </div>
    </div>
  );
}

const ENTITY_COLOR: Record<EntityType, string> = {
  person: 'var(--entity-person)',
  work: 'var(--entity-work)',
  letter: 'var(--entity-letter)',
  event: 'var(--entity-event)',
  concept: 'var(--entity-concept)',
  place: 'var(--entity-place)',
  claim: 'var(--entity-claim)',
};

const ENTITY_KICKER: Record<EntityType, string> = {
  person: '§ 人物预览 · Person',
  work: '§ 原典著作 · Work',
  letter: '§ 里程碑书信 · Letter',
  event: '§ 生平与历史事件 · Event',
  concept: '§ 核心概念 · Concept',
  place: '§ 流亡与活动地 · Place',
  claim: '§ 思想主张 · Claim',
};

function EntityChip({
  kind,
  id,
  label,
  sub,
}: {
  kind: EntityType;
  id: string;
  label: string;
  sub?: string;
}) {
  return (
    <button
      type="button"
      class="dossier-link-chip"
      onClick={() => atlasStore.openDossier({ kind, id })}
    >
      <span
        class="filter-dot"
        style={{ background: ENTITY_COLOR[kind], width: '7px', height: '7px' }}
      />
      <span>{label}</span>
      {sub && (
        <span
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: 'var(--ink-muted)' }}
        >
          {sub}
        </span>
      )}
    </button>
  );
}

function PersonBody({ person, index }: { person: Person; index: AtlasIndex }) {
  const works = Array.from(index.works.values()).filter((w) => w.author_ids.includes(person.id));
  const letters = Array.from(index.letters.values()).filter(
    (lt) => lt.sender_id === person.id || lt.recipient_id === person.id,
  );
  const claims = Array.from(index.claims.values()).filter((c) => c.author_id === person.id);
  const sampleQuote = claims.find((c) => c.primary_quote)?.primary_quote;
  const rels = (index.relationsByNode.get(person.id) ?? []).filter((r) => {
    const otherId = r.source === person.id ? r.target : r.source;
    return index.persons.has(otherId);
  });

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2 class="dossier-title">{person.name_zh}</h2>
          <div class="dossier-orig">{person.name_orig}</div>
        </div>
        {person.id === 'person-marx' && (
          <div
            style={{
              width: '66px',
              height: '66px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '1.5px solid var(--brass-antique)',
              background: '#faf7f0',
              flexShrink: 0,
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
      <div class="dossier-meta-bar">
        <span>
          {person.birth_year < 0 ? `前${Math.abs(person.birth_year)}` : person.birth_year}–
          {person.death_year === null
            ? '今'
            : person.death_year < 0
              ? `前${Math.abs(person.death_year)}`
              : person.death_year}
        </span>
        <span>·</span>
        <span>{PERSON_GROUP_LABELS[person.group]}</span>
        <span>·</span>
        <span>{person.main_place_label}</span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn primary"
          onClick={() => atlasStore.openFullReader({ kind: 'person', id: person.id })}
        >
          <span>展开人物全传精读</span>
          <ArrowUpRight size={13} strokeWidth={1.8} />
        </button>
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

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 历史定位</div>
        <p style={{ margin: 0, fontWeight: 600 }}>{person.role_summary}</p>
        <p style={{ margin: '5px 0 0', fontSize: '13px', color: 'var(--ink-secondary)' }}>
          与马克思的思想关联：{person.relation_to_marx}
        </p>
      </div>

      {sampleQuote && <PrimaryQuoteCard quote={sampleQuote} compact />}

      <div class="dossier-section-head">生平大事纪要</div>
      <ul class="dossier-bullet-list">
        {person.bio_event_style.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>

      {works.length > 0 && (
        <>
          <div class="dossier-section-head">代表原典著作 ({works.length})</div>
          <div class="dossier-chip-list">
            {works.slice(0, 8).map((w) => (
              <EntityChip
                key={w.id}
                kind="work"
                id={w.id}
                label={w.name_zh}
                sub={String(w.written_year)}
              />
            ))}
          </div>
        </>
      )}

      {letters.length > 0 && (
        <>
          <div class="dossier-section-head">相关核心书信 ({letters.length})</div>
          <div class="dossier-chip-list">
            {letters.slice(0, 6).map((lt) => (
              <EntityChip
                key={lt.id}
                kind="letter"
                id={lt.id}
                label={lt.name_zh}
                sub={lt.date_label}
              />
            ))}
          </div>
        </>
      )}

      {rels.length > 0 && (
        <>
          <div class="dossier-section-head">思想与人际脉络 ({rels.length})</div>
          <div class="dossier-chip-list">
            {rels.slice(0, 12).map((r) => {
              const otherId = r.source === person.id ? r.target : r.source;
              const other = index.persons.get(otherId);
              if (!other) return null;
              return (
                <EntityChip
                  key={r.id}
                  kind="person"
                  id={other.id}
                  label={other.name_zh}
                  sub={RELATION_TYPE_LABELS[r.type]}
                />
              );
            })}
          </div>
        </>
      )}

      <CitationList urls={person.citation_urls} />
    </>
  );
}

function WorkBody({ work, index }: { work: Work; index: AtlasIndex }) {
  const place = index.places.get(work.place_id);
  const authors = work.author_ids
    .map((id) => index.persons.get(id))
    .filter((x): x is Person => Boolean(x));
  const concepts = work.concept_ids
    .map((id) => index.concepts.get(id))
    .filter((x): x is Concept => Boolean(x));

  return (
    <>
      <h2 class="dossier-title">{work.name_zh}</h2>
      <div class="dossier-orig">{work.name_orig}</div>
      <div class="dossier-meta-bar">
        <span>写作 {work.written_period}</span>
        <span>·</span>
        <span>
          首刊 {work.pub_year}
          {work.posthumous ? '（遗稿出版）' : ''}
        </span>
        <span>·</span>
        <span>{work.mega_ref}</span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn primary"
          onClick={() => atlasStore.openFullReader({ kind: 'work', id: work.id })}
        >
          <BookOpen size={13} strokeWidth={1.7} />
          <span>展开全幅精读</span>
          <ArrowUpRight size={13} strokeWidth={1.8} />
        </button>
        {place && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openDossier({ kind: 'place', id: place.id })}
          >
            <MapPin size={13} strokeWidth={1.6} />
            写作地：{place.name_zh}
          </button>
        )}
      </div>

      {work.primary_quotes[0] && (
        <PrimaryQuoteCard quote={work.primary_quotes[0]} compact accentColor="var(--entity-work)" />
      )}

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 典籍提要</div>
        <p class="dossier-paragraph" style={{ marginBottom: 0 }}>
          {work.summary}
        </p>
      </div>

      <div class="dossier-section-head">核心理论突破</div>
      <ul class="dossier-bullet-list">
        {work.key_breakthroughs.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>

      <div class="dossier-section-head">著者与核心概念</div>
      <div class="dossier-chip-list">
        {authors.map((a) => (
          <EntityChip key={a.id} kind="person" id={a.id} label={a.name_zh} />
        ))}
        {concepts.map((c) => (
          <EntityChip key={c.id} kind="concept" id={c.id} label={c.name_zh} sub={c.name_orig} />
        ))}
      </div>

      <CitationList urls={work.citation_urls} />
    </>
  );
}

function LetterBody({ letter, index }: { letter: Letter; index: AtlasIndex }) {
  const place = index.places.get(letter.place_id);
  const works = letter.related_work_ids
    .map((id) => index.works.get(id))
    .filter((x): x is Work => Boolean(x));
  const concepts = letter.concept_ids
    .map((id) => index.concepts.get(id))
    .filter((x): x is Concept => Boolean(x));

  return (
    <>
      <h2 class="dossier-title">{letter.name_zh}</h2>
      <div class="dossier-orig">{letter.name_orig}</div>
      <div class="dossier-meta-bar">
        <span>{letter.date_label}</span>
        <span>·</span>
        <span>致 {letter.recipient_name_zh}</span>
        <span>·</span>
        <span>{letter.mega_ref}</span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn primary"
          onClick={() => atlasStore.openFullReader({ kind: 'letter', id: letter.id })}
        >
          <Mail size={13} strokeWidth={1.7} />
          <span>在书信精读库展开</span>
          <ArrowUpRight size={13} strokeWidth={1.8} />
        </button>
        {place && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openDossier({ kind: 'place', id: place.id })}
          >
            <MapPin size={13} strokeWidth={1.6} />
            发信地：{place.name_zh}
          </button>
        )}
      </div>

      <PrimaryQuoteCard
        quote={letter.primary_quote}
        compact
        accentColor="var(--entity-letter)"
        label="书信原典直引"
      />

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 思想转折意义</div>
        <p class="dossier-paragraph" style={{ marginBottom: '6px' }}>
          {letter.theoretical_significance}
        </p>
        <p
          class="dossier-paragraph"
          style={{ marginBottom: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}
        >
          写作语境：{letter.historical_context}
        </p>
      </div>

      {(works.length > 0 || concepts.length > 0) && (
        <>
          <div class="dossier-section-head">关联著作与核心概念</div>
          <div class="dossier-chip-list">
            {works.map((w) => (
              <EntityChip
                key={w.id}
                kind="work"
                id={w.id}
                label={w.name_zh}
                sub={String(w.written_year)}
              />
            ))}
            {concepts.map((c) => (
              <EntityChip key={c.id} kind="concept" id={c.id} label={c.name_zh} />
            ))}
          </div>
        </>
      )}

      <CitationList urls={letter.citation_urls} />
    </>
  );
}

function EventBody({ ev, index }: { ev: LifeEvent; index: AtlasIndex }) {
  const place = index.places.get(ev.place_id);
  const era = index.eras.get(ev.era_id);
  const participants = ev.participants_ids
    .map((id) => index.persons.get(id))
    .filter((x): x is Person => Boolean(x));
  const works = ev.triggered_work_ids
    .map((id) => index.works.get(id))
    .filter((x): x is Work => Boolean(x));
  const concepts = ev.concept_ids
    .map((id) => index.concepts.get(id))
    .filter((x): x is Concept => Boolean(x));

  return (
    <>
      <h2 class="dossier-title">{ev.name_zh}</h2>
      {ev.name_orig && <div class="dossier-orig">{ev.name_orig}</div>}
      <div class="dossier-meta-bar">
        <span>{ev.date_label}</span>
        <span>·</span>
        <span>{EVENT_CATEGORY_LABELS[ev.category]}</span>
        {era && (
          <>
            <span>·</span>
            <span>{era.short_label}</span>
          </>
        )}
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn"
          onClick={() => atlasStore.focusEventOnMap(ev.id)}
        >
          <Compass size={13} strokeWidth={1.6} />
          在西欧地图定位 ({ev.year})
        </button>
        {place && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openDossier({ kind: 'place', id: place.id })}
          >
            <MapPin size={13} strokeWidth={1.6} />
            发生地：{place.name_zh}
          </button>
        )}
      </div>

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">历史编年考证</div>
        <p class="dossier-paragraph" style={{ marginBottom: 0 }}>
          {ev.description}
        </p>
      </div>

      <div class="dossier-section-head">亲历与相关人物</div>
      <div class="dossier-chip-list">
        {participants.map((p) => (
          <EntityChip key={p.id} kind="person" id={p.id} label={p.name_zh} />
        ))}
      </div>

      {works.length > 0 && (
        <>
          <div class="dossier-section-head">催生的经典原典</div>
          <div class="dossier-chip-list">
            {works.map((w) => (
              <EntityChip
                key={w.id}
                kind="work"
                id={w.id}
                label={w.name_zh}
                sub={String(w.written_year)}
              />
            ))}
          </div>
        </>
      )}

      {concepts.length > 0 && (
        <>
          <div class="dossier-section-head">关联核心概念</div>
          <div class="dossier-chip-list">
            {concepts.map((c) => (
              <EntityChip key={c.id} kind="concept" id={c.id} label={c.name_zh} />
            ))}
          </div>
        </>
      )}

      <CitationList urls={ev.citation_urls} />
    </>
  );
}

function ConceptBody({ concept, index }: { concept: Concept; index: AtlasIndex }) {
  const work = index.works.get(concept.proposed_work_id);

  return (
    <>
      <h2 class="dossier-title">{concept.name_zh}</h2>
      <div class="dossier-orig">{concept.name_orig}</div>
      <div class="dossier-meta-bar">
        <span>提出 {concept.proposed_year}</span>
        <span>·</span>
        <span>{CONCEPT_DOMAIN_LABELS[concept.domain]}</span>
        <span>·</span>
        <span>{concept.successor_notes.length} 位后来者发展</span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn primary"
          onClick={() => atlasStore.openFullReader({ kind: 'concept', id: concept.id })}
        >
          <BookOpen size={13} strokeWidth={1.7} />
          <span>在精读库展开词条</span>
          <ArrowUpRight size={13} strokeWidth={1.8} />
        </button>
        {work && (
          <button
            type="button"
            class="dossier-action-btn"
            onClick={() => atlasStore.openDossier({ kind: 'work', id: work.id })}
          >
            奠基著作：{work.name_zh.slice(0, 14)}
          </button>
        )}
      </div>

      {concept.primary_quotes[0] && (
        <PrimaryQuoteCard
          quote={concept.primary_quotes[0]}
          compact
          accentColor="var(--entity-concept)"
        />
      )}

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者导读 · 词义界定与语源考辨</div>
        <p class="dossier-paragraph">{concept.definition_plain}</p>
        <p
          class="dossier-paragraph"
          style={{ marginBottom: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}
        >
          {concept.philology_note}
        </p>
      </div>

      <div class="dossier-section-head">
        百年回响 · 后来者旁注 ({concept.successor_notes.length})
      </div>
      {concept.successor_notes.map((sn) => (
        <div key={`${sn.person_id}-${sn.year}`} class="dossier-successor-card">
          <div class="dossier-successor-head">
            <button
              type="button"
              class="dossier-successor-name"
              onClick={() => atlasStore.openDossier({ kind: 'person', id: sn.person_id })}
            >
              {sn.successor_name_zh} · {sn.key_concept}
            </button>
            <span class="dossier-successor-year">{sn.year}</span>
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)', marginBottom: '4px' }}>
            {sn.source_work}
          </div>
          <p class="dossier-paragraph" style={{ fontSize: '13px', margin: 0 }}>
            {sn.note_text}
          </p>
        </div>
      ))}

      <CitationList urls={concept.citation_urls} />
    </>
  );
}

function PlaceBody({ place, index }: { place: Place; index: AtlasIndex }) {
  const events = Array.from(index.events.values())
    .filter((e) => e.place_id === place.id)
    .sort((a, b) => a.year - b.year);
  const works = Array.from(index.works.values()).filter((w) => w.place_id === place.id);
  const letters = Array.from(index.letters.values()).filter((lt) => lt.place_id === place.id);

  return (
    <>
      <h2 class="dossier-title">{place.name_zh}</h2>
      <div class="dossier-orig">{place.name_orig}</div>
      <div class="dossier-meta-bar">
        <span>{place.country_hist}</span>
        <span>·</span>
        <span>
          {place.lat_lng[0].toFixed(2)}°N, {place.lat_lng[1].toFixed(2)}°E
        </span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn"
          onClick={() => atlasStore.jumpToEntityInLens(place.id, 'chronicle-atlas')}
        >
          <Compass size={13} strokeWidth={1.6} />
          在西欧地图聚焦
        </button>
      </div>

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">历史地理坐标与意义</div>
        <p class="dossier-paragraph" style={{ marginBottom: 0 }}>
          {place.significance}
        </p>
      </div>

      <div class="dossier-section-head">居留时段与历史遗址</div>
      <ul class="dossier-bullet-list">
        {place.stay_periods.map((sp, i) => (
          <li key={i}>{sp.label}</li>
        ))}
        {place.addresses.map((addr, i) => (
          <li key={`a-${i}`} style={{ color: 'var(--ink-secondary)' }}>
            遗址：{addr}
          </li>
        ))}
      </ul>

      {events.length > 0 && (
        <>
          <div class="dossier-section-head">此地发生的重大事件 ({events.length})</div>
          <div class="dossier-chip-list">
            {events.map((ev) => (
              <EntityChip
                key={ev.id}
                kind="event"
                id={ev.id}
                label={ev.name_zh}
                sub={String(ev.year)}
              />
            ))}
          </div>
        </>
      )}

      {(works.length > 0 || letters.length > 0) && (
        <>
          <div class="dossier-section-head">在此诞生的著作与书信</div>
          <div class="dossier-chip-list">
            {works.map((w) => (
              <EntityChip
                key={w.id}
                kind="work"
                id={w.id}
                label={w.name_zh}
                sub={String(w.written_year)}
              />
            ))}
            {letters.map((lt) => (
              <EntityChip
                key={lt.id}
                kind="letter"
                id={lt.id}
                label={lt.name_zh}
                sub={lt.date_label}
              />
            ))}
          </div>
        </>
      )}

      <CitationList urls={place.citation_urls} />
    </>
  );
}

function ClaimBody({ claim, index }: { claim: Claim; index: AtlasIndex }) {
  const author = index.persons.get(claim.author_id);
  const work = claim.source_work_id ? index.works.get(claim.source_work_id) : undefined;
  const rels = (index.relationsByNode.get(claim.id) ?? []).filter(
    (r) => r.type === 'agreement_with' || r.type === 'disagreement_with' || r.type === 'extends',
  );

  return (
    <>
      <h2 class="dossier-title">{claim.name_zh}</h2>
      <div class="dossier-meta-bar">
        <span>{claim.year < 0 ? `公元前 ${Math.abs(claim.year)}` : claim.year}</span>
        {author && (
          <>
            <span>·</span>
            <span>{author.name_zh}</span>
          </>
        )}
        <span>·</span>
        <span>{claim.cats.map((c) => CLAIM_CATEGORY_LABELS[c]).join(' / ')}</span>
      </div>

      <div class="dossier-actions-row">
        <button
          type="button"
          class="dossier-action-btn"
          onClick={() => atlasStore.jumpToEntityInLens(claim.id, 'debates')}
        >
          <GitBranch size={13} strokeWidth={1.6} />在 45° 谱系中定位
        </button>
        {work && (
          <button
            type="button"
            class="dossier-action-btn primary"
            onClick={() => atlasStore.openFullReader({ kind: 'work', id: work.id })}
          >
            <BookOpen size={13} strokeWidth={1.6} />
            精读原典著作 ↗
          </button>
        )}
      </div>

      {claim.primary_quote && <PrimaryQuoteCard quote={claim.primary_quote} compact />}

      <div class="editorial-note-box">
        <div class="editorial-note-kicker">学者提炼 · 核心论点</div>
        <p class="dossier-paragraph" style={{ marginBottom: '4px' }}>
          {claim.claim_text}
        </p>
        <div
          style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ink-muted)' }}
        >
          文献出处：{claim.reference}
        </div>
      </div>

      {author && (
        <>
          <div class="dossier-section-head">提出者</div>
          <div class="dossier-chip-list">
            <EntityChip kind="person" id={author.id} label={author.name_zh} />
          </div>
        </>
      )}

      {rels.length > 0 && (
        <>
          <div class="dossier-section-head">直接回应与交锋主张 ({rels.length})</div>
          {rels.map((r) => {
            const otherId = r.source === claim.id ? r.target : r.source;
            const other = index.claims.get(otherId);
            if (!other) return null;
            const otherAuthor = index.persons.get(other.author_id);
            const relColor =
              r.type === 'agreement_with'
                ? 'var(--rel-agree)'
                : r.type === 'disagreement_with'
                  ? 'var(--rel-disagree)'
                  : 'var(--rel-extends)';
            return (
              <div key={r.id} class="dossier-successor-card" style={{ borderLeftColor: relColor }}>
                <div class="dossier-successor-head">
                  <button
                    type="button"
                    class="dossier-successor-name"
                    onClick={() => atlasStore.openDossier({ kind: 'claim', id: other.id })}
                  >
                    {other.name_zh}
                  </button>
                  <span style={{ fontSize: '11px', color: relColor, fontWeight: 600 }}>
                    {RELATION_TYPE_LABELS[r.type]}
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>
                  {otherAuthor?.name_zh} ({other.year})
                </div>
                {r.note && (
                  <div
                    style={{ fontSize: '12.5px', marginTop: '4px', color: 'var(--ink-secondary)' }}
                  >
                    {r.note}
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}

      <CitationList urls={claim.citation_urls} />
    </>
  );
}

export function DossierDrawer() {
  const { dossierStack, index } = useAtlasStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && atlasStore.getState().dossierStack.length > 0) {
        atlasStore.closeDossier();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!index || dossierStack.length === 0) return null;
  const current = dossierStack[dossierStack.length - 1];

  let body: preact.JSX.Element | null = null;
  let kicker: string;
  let kickerColor: string;
  let fullExpandTarget: { kind: 'person' | 'work' | 'letter' | 'concept'; id: string } | null =
    null;

  if (current.kind === 'relation') {
    const rel = index.relations.get(current.id);
    if (!rel) return null;
    const src = index.allEntities.get(rel.source);
    const tgt = index.allEntities.get(rel.target);
    kicker = `§ 思想交锋 · ${RELATION_TYPE_LABELS[rel.type]}`;
    kickerColor =
      rel.type === 'agreement_with'
        ? 'var(--rel-agree)'
        : rel.type === 'disagreement_with'
          ? 'var(--rel-disagree)'
          : 'var(--accent-marx)';
    body = (
      <>
        <h2 class="dossier-title">{RELATION_TYPE_LABELS[rel.type]}</h2>
        {rel.year && (
          <div class="dossier-meta-bar">
            <span>发生年代 · {rel.year}</span>
          </div>
        )}
        {rel.note && (
          <div class="editorial-note-box">
            <div class="editorial-note-kicker">交锋说明</div>
            <p style={{ margin: 0 }}>{rel.note}</p>
          </div>
        )}
        <div class="dossier-section-head">关联两端</div>
        <div class="dossier-chip-list">
          {src && <EntityChip kind={src.type} id={src.id} label={src.name_zh} />}
          {tgt && <EntityChip kind={tgt.type} id={tgt.id} label={tgt.name_zh} />}
        </div>
      </>
    );
  } else {
    const entity = index.allEntities.get(current.id);
    if (!entity) return null;
    kicker = ENTITY_KICKER[entity.type];
    kickerColor = ENTITY_COLOR[entity.type];

    if (entity.type === 'person') {
      body = <PersonBody person={entity} index={index} />;
      fullExpandTarget = { kind: 'person', id: entity.id };
    } else if (entity.type === 'work') {
      body = <WorkBody work={entity} index={index} />;
      fullExpandTarget = { kind: 'work', id: entity.id };
    } else if (entity.type === 'letter') {
      body = <LetterBody letter={entity} index={index} />;
      fullExpandTarget = { kind: 'letter', id: entity.id };
    } else if (entity.type === 'event') {
      body = <EventBody ev={entity} index={index} />;
    } else if (entity.type === 'concept') {
      body = <ConceptBody concept={entity} index={index} />;
      fullExpandTarget = { kind: 'concept', id: entity.id };
    } else if (entity.type === 'place') {
      body = <PlaceBody place={entity} index={index} />;
    } else if (entity.type === 'claim') {
      body = <ClaimBody claim={entity} index={index} />;
    }
  }

  return (
    <aside class="dossier-drawer" aria-label="编辑档案预览抽屉">
      <div class="dossier-header">
        <div class="dossier-header-left">
          {dossierStack.length > 1 && (
            <button
              type="button"
              class="dossier-back-btn"
              onClick={() => atlasStore.popDossier()}
              aria-label="返回上一条档案"
            >
              <ArrowLeft size={13} strokeWidth={1.7} />
              返回
            </button>
          )}
          <span class="dossier-kicker" style={{ color: kickerColor }}>
            {kicker}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {fullExpandTarget && (
            <button
              type="button"
              class="dossier-expand-btn"
              title="展开为全幅杂志精读页面"
              onClick={() => atlasStore.openFullReader(fullExpandTarget)}
            >
              <span>展开全幅精读</span>
              <ArrowUpRight size={13} strokeWidth={1.8} />
            </button>
          )}
          <button
            type="button"
            class="dossier-close-btn"
            aria-label="关闭档案抽屉"
            onClick={() => atlasStore.closeDossier()}
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div class="dossier-body">{body}</div>
    </aside>
  );
}
