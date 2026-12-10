// Marx Atlas v3 · 统一权威知识图谱类型系统（Single Source of Truth）
// 覆盖 7 大知识实体（person / work / letter / event / concept / place / claim）
// + 4 时期（era）+ 13 站流亡轨迹（itinerary）+ 5 大思想交锋（debate）
// + 3 条策展精读路线（learning_path）+ 类型化关系（relation）

export type LatLng = [number, number]; // [lat, lng] WGS84

export type EntityType = 'person' | 'work' | 'letter' | 'event' | 'concept' | 'place' | 'claim';

export type LensId = 'constellation' | 'chronicle-atlas' | 'debates' | 'library';

export type LibraryShelf = 'works' | 'letters' | 'concepts';

export type TimelineScope = 'lifetime' | 'panoramic'; // 1818-1883 精控 vs 1770-2005 全景

export type ClaimCategory =
  | 'me' // 形而上学与本体论
  | 'ep' // 认识论与方法论
  | 'et' // 伦理与人的解放
  | 'po' // 政治与国家
  | 'ec' // 政治经济学
  | 'hi' // 历史唯物主义
  | 're' // 宗教与意识形态
  | 'mp'; // 元哲学与实践

export const CLAIM_CATEGORIES: readonly ClaimCategory[] = [
  'me',
  'ep',
  'et',
  'po',
  'ec',
  'hi',
  're',
  'mp',
] as const;

export const CLAIM_CATEGORY_LABELS: Record<ClaimCategory, string> = {
  me: '哲学本体',
  ep: '方法认识',
  et: '人的解放',
  po: '政治国家',
  ec: '政治经济',
  hi: '唯物史观',
  re: '意识形态',
  mp: '实践哲学',
};

/**
 * 原典直引结构（v3 核心考据规范）
 * 严格区分「原典中译 + 原文关键句 + 精确卷页/日期」与「编者现代导读」
 */
export interface PrimaryQuote {
  zh: string; // 权威中译原典直引（如中央编译局《马恩文集》/《马恩全集》通行译文）
  orig: string; // 德/英/法/古希腊原文关键句
  orig_lang: 'de' | 'en' | 'fr' | 'grc';
  source_ref: string; // 精确卷册章节或书信日期，如 MEGA² II/5, S. 44 / 《马恩文集》第5卷
  citation_url: string;
}

export interface ScholarlyDebate {
  title: string;
  positions: string;
}

export interface WorkOutlineItem {
  part: string;
  focus: string;
}

export interface Era {
  id: string;
  order: number;
  name_zh: string;
  name_en: string;
  short_label: string;
  year_start: number;
  year_end: number;
  summary: string;
  color: string;
  key_place_ids: string[];
}

export interface PlaceStayPeriod {
  start: number;
  end: number;
  label: string;
}

export interface Place {
  id: string;
  type: 'place';
  name_zh: string;
  name_orig: string;
  aliases: string[];
  country_hist: string;
  lat_lng: LatLng;
  stay_periods: PlaceStayPeriod[];
  significance: string;
  addresses: string[];
  citation_urls: string[];
}

export interface ItineraryStop {
  id: string;
  order: number;
  place_id: string;
  era_id: string;
  year_start: number;
  year_end: number;
  period_label: string;
  title_zh: string;
  narrative: string;
  key_event_ids: string[];
  key_work_ids: string[];
}

export type PersonGroup =
  | 'marx'
  | 'family_comrades'
  | 'sources_philosophy'
  | 'sources_economy'
  | 'sources_socialism'
  | 'young_hegelians'
  | 'contemporaries_rivals'
  | 'successors';

export const PERSON_GROUP_LABELS: Record<PersonGroup, string> = {
  marx: '核心主角',
  family_comrades: '家庭与并肩战友',
  sources_philosophy: '思想渊源 · 哲学',
  sources_economy: '思想渊源 · 政治经济学',
  sources_socialism: '思想渊源 · 空想社会主义',
  young_hegelians: '青年黑格尔派与早期交锋',
  contemporaries_rivals: '同时代工人运动与论敌',
  successors: '百年回响 · 后来者谱系',
};

export interface Person {
  id: string;
  type: 'person';
  name_zh: string;
  name_orig: string;
  aliases: string[];
  group: PersonGroup;
  birth_year: number;
  death_year: number | null;
  main_location_lat_lng: LatLng;
  main_place_label: string;
  role_summary: string;
  relation_to_marx: string;
  bio_event_style: string[];
  citation_urls: string[];
  wikidata_id?: string;
}

export interface Work {
  id: string;
  type: 'work';
  name_zh: string;
  name_orig: string;
  aliases: string[];
  author_ids: string[];
  written_year: number;
  written_period: string;
  pub_year: number;
  posthumous: boolean;
  place_id: string;
  era_id: string;
  mega_ref: string;
  summary: string;
  writing_context: string;
  mega_history: string;
  structure_outline: WorkOutlineItem[];
  primary_quotes: PrimaryQuote[];
  scholarly_debates: ScholarlyDebate[];
  key_breakthroughs: string[];
  concept_ids: string[];
  citation_urls: string[];
}

export interface Letter {
  id: string;
  type: 'letter';
  name_zh: string;
  name_orig: string;
  aliases: string[];
  date_label: string;
  year: number;
  sender_id: string;
  recipient_name_zh: string;
  recipient_name_orig: string;
  recipient_id?: string;
  place_id: string;
  era_id: string;
  mega_ref: string;
  historical_context: string;
  theoretical_significance: string;
  primary_quote: PrimaryQuote;
  related_work_ids: string[];
  concept_ids: string[];
  citation_urls: string[];
}

export type EventCategory = 'biography' | 'intellectual' | 'political' | 'publication' | 'exile';

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  biography: '个人生平',
  intellectual: '思想转折',
  political: '政治斗争',
  publication: '重要著述',
  exile: '政治流亡',
};

export interface LifeEvent {
  id: string;
  type: 'event';
  name_zh: string;
  name_orig?: string;
  date_label: string;
  year: number;
  end_year?: number;
  era_id: string;
  place_id: string;
  lat_lng: LatLng;
  category: EventCategory;
  importance: 1 | 2 | 3;
  description: string;
  participants_ids: string[];
  triggered_work_ids: string[];
  concept_ids: string[];
  citation_urls: string[];
}

export interface SuccessorNote {
  person_id: string;
  successor_name_zh: string;
  successor_name_orig: string;
  year: number;
  source_work: string;
  key_concept: string;
  note_text: string;
  citation_urls: string[];
}

export interface ConceptEvolutionStage {
  year: number;
  work_id?: string;
  stage: string;
}

export type ConceptDomain =
  | 'philosophy'
  | 'political_economy'
  | 'history_society'
  | 'politics_state';

export const CONCEPT_DOMAIN_LABELS: Record<ConceptDomain, string> = {
  philosophy: '哲学与实践',
  political_economy: '政治经济学批判',
  history_society: '历史唯物主义与社会',
  politics_state: '国家、革命与共产主义',
};

export interface Concept {
  id: string;
  type: 'concept';
  name_zh: string;
  name_orig: string;
  aliases: string[];
  proposed_year: number;
  proposed_work_id: string;
  era_id: string;
  domain: ConceptDomain;
  definition_plain: string;
  philology_note: string;
  primary_quotes: PrimaryQuote[];
  scholarly_debates: ScholarlyDebate[];
  evolution_stages: ConceptEvolutionStage[];
  related_concept_ids: string[];
  successor_notes: SuccessorNote[];
  citation_urls: string[];
}

export interface Claim {
  id: string;
  type: 'claim';
  name_zh: string;
  name_orig?: string;
  claim_text: string;
  primary_quote?: PrimaryQuote;
  author_id: string;
  source_work_id?: string;
  concept_ids: string[];
  year: number;
  cats: ClaimCategory[];
  keywords: string;
  reference: string;
  citation_urls: string[];
}

export type DebateStance =
  | 'critique_surpass'
  | 'critical_inherit'
  | 'political_rupture'
  | 'successor_debate';

export const DEBATE_STANCE_LABELS: Record<DebateStance, string> = {
  critique_surpass: '批判超越',
  critical_inherit: '批判继承',
  political_rupture: '路线决裂',
  successor_debate: '后世论战',
};

export interface DebateExchange {
  id: string;
  proposition_zh: string;
  stance: DebateStance;
  opponent_person_id: string;
  opponent_claim_id?: string;
  opponent_position_zh: string;
  opponent_quote: PrimaryQuote;
  reply_person_id: string;
  reply_claim_id?: string;
  reply_position_zh: string;
  reply_quote: PrimaryQuote;
  paradigm_shift_note: string;
  related_work_ids: string[];
  related_concept_ids: string[];
}

export interface DebateTopic {
  id: string;
  order: number;
  short_label: string;
  title_zh: string;
  subtitle_zh: string;
  period_label: string;
  era_id: string;
  overview: string;
  core_question: string;
  participant_ids: string[];
  exchanges: DebateExchange[];
}

export interface LearningPathStop {
  order: number;
  title_zh: string;
  subtitle_zh: string;
  lens: LensId;
  target_kind: EntityType | 'debate';
  target_id: string;
  year?: number;
  guide_note: string;
}

export interface LearningPath {
  id: string;
  order: number;
  title_zh: string;
  duration_label: string;
  audience_tag: string;
  summary: string;
  accent_color: string;
  stops: LearningPathStop[];
}

export type AtlasRelationType =
  | 'mentor'
  | 'influences'
  | 'friend_collaborator'
  | 'opponent'
  | 'family'
  | 'authored'
  | 'proposed_concept'
  | 'participated_in'
  | 'agreement_with'
  | 'disagreement_with'
  | 'extends'
  | 'developed_concept';

export const RELATION_TYPE_LABELS: Record<AtlasRelationType, string> = {
  mentor: '师承启蒙',
  influences: '思想影响',
  friend_collaborator: '战友合作',
  opponent: '核心论战',
  family: '亲属伴侣',
  authored: '著述创作',
  proposed_concept: '提出概念',
  participated_in: '亲历事件',
  agreement_with: '同意与继承',
  disagreement_with: '批判与反驳',
  extends: '内部演进',
  developed_concept: '后来者发展',
};

export interface AtlasRelation {
  id: string;
  source: string;
  target: string;
  type: AtlasRelationType;
  year?: number;
  note?: string;
}

export type AnyEntity = Person | Work | Letter | LifeEvent | Concept | Place | Claim;

export interface AtlasDataset {
  meta: {
    version: string;
    generated_at: string;
    counts: {
      eras: number;
      places: number;
      itinerary: number;
      persons: number;
      works: number;
      letters: number;
      events: number;
      concepts: number;
      successor_notes: number;
      claims: number;
      debates: number;
      debate_exchanges: number;
      learning_paths: number;
      relations: number;
      primary_quotes_total: number;
    };
  };
  eras: Era[];
  places: Place[];
  itinerary: ItineraryStop[];
  persons: Person[];
  works: Work[];
  letters: Letter[];
  events: LifeEvent[];
  concepts: Concept[];
  claims: Claim[];
  debates: DebateTopic[];
  learning_paths: LearningPath[];
  relations: AtlasRelation[];
}

export interface SelectedDossierItem {
  kind: EntityType | 'relation';
  id: string;
}

export type FullReaderTarget =
  | { kind: 'person'; id: string }
  | { kind: 'work'; id: string }
  | { kind: 'letter'; id: string }
  | { kind: 'concept'; id: string };
