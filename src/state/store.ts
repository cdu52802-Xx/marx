// Marx Atlas v3 · 集中式响应式状态中心（零监听器泄漏 · 单向数据流）
// 支持 7 大知识实体（含书信）+ 5 大思想交锋 + 3 条策展精读路线 + 双层级精读态 + 上下文时间轴

import { useEffect, useState } from 'preact/hooks';
import type {
  AnyEntity,
  AtlasDataset,
  AtlasRelation,
  Claim,
  Concept,
  DebateTopic,
  Era,
  FullReaderTarget,
  ItineraryStop,
  LearningPath,
  LensId,
  Letter,
  LibraryShelf,
  LifeEvent,
  Person,
  Place,
  SelectedDossierItem,
  TimelineScope,
  Work,
} from '../types/atlas.ts';

export interface AtlasIndex {
  eras: Map<string, Era>;
  places: Map<string, Place>;
  itinerary: Map<string, ItineraryStop>;
  persons: Map<string, Person>;
  works: Map<string, Work>;
  letters: Map<string, Letter>;
  events: Map<string, LifeEvent>;
  concepts: Map<string, Concept>;
  claims: Map<string, Claim>;
  debates: Map<string, DebateTopic>;
  learningPaths: Map<string, LearningPath>;
  relations: Map<string, AtlasRelation>;
  allEntities: Map<string, AnyEntity>;
  relationsByNode: Map<string, AtlasRelation[]>;
}

export function buildAtlasIndex(dataset: AtlasDataset): AtlasIndex {
  const eras = new Map(dataset.eras.map((e) => [e.id, e]));
  const places = new Map(dataset.places.map((p) => [p.id, p]));
  const itinerary = new Map(dataset.itinerary.map((s) => [s.id, s]));
  const persons = new Map(dataset.persons.map((p) => [p.id, p]));
  const works = new Map(dataset.works.map((w) => [w.id, w]));
  const letters = new Map(dataset.letters.map((lt) => [lt.id, lt]));
  const events = new Map(dataset.events.map((e) => [e.id, e]));
  const concepts = new Map(dataset.concepts.map((c) => [c.id, c]));
  const claims = new Map(dataset.claims.map((c) => [c.id, c]));
  const debates = new Map(dataset.debates.map((d) => [d.id, d]));
  const learningPaths = new Map(dataset.learning_paths.map((lp) => [lp.id, lp]));
  const relations = new Map(dataset.relations.map((r) => [r.id, r]));

  const allEntities = new Map<string, AnyEntity>();
  for (const e of [
    ...dataset.persons,
    ...dataset.works,
    ...dataset.letters,
    ...dataset.events,
    ...dataset.concepts,
    ...dataset.places,
    ...dataset.claims,
  ]) {
    allEntities.set(e.id, e);
  }

  const relationsByNode = new Map<string, AtlasRelation[]>();
  for (const r of dataset.relations) {
    if (!relationsByNode.has(r.source)) relationsByNode.set(r.source, []);
    if (!relationsByNode.has(r.target)) relationsByNode.set(r.target, []);
    relationsByNode.get(r.source)!.push(r);
    relationsByNode.get(r.target)!.push(r);
  }

  return {
    eras,
    places,
    itinerary,
    persons,
    works,
    letters,
    events,
    concepts,
    claims,
    debates,
    learningPaths,
    relations,
    allEntities,
    relationsByNode,
  };
}

export interface ConstellationFilters {
  persons: boolean;
  works: boolean;
  letters: boolean;
  events: boolean;
  concepts: boolean;
  showSuccessors: boolean;
}

export type ConstellationMode = 'clusters' | 'full';

export type DebateViewMode = 'theatre' | 'poster';

export interface AtlasMapLayers {
  persons: boolean;
  events: boolean;
  places: boolean;
  relations: boolean;
  migration: boolean;
  borders: boolean;
}

export interface AtlasState {
  loading: boolean;
  error: string | null;
  dataset: AtlasDataset | null;
  index: AtlasIndex | null;
  activeLens: LensId;
  cursorYear: number;
  timelineScope: TimelineScope;
  isPlaying: boolean;
  dossierStack: SelectedDossierItem[];
  fullReaderTarget: FullReaderTarget | null;
  searchOpen: boolean;
  aboutOpen: boolean;
  // Lens 1: 语义星团模式与策展路线
  constellationMode: ConstellationMode;
  focusedClusterId: string | null;
  constellationFilters: ConstellationFilters;
  activePathId: string | null;
  activePathStopIndex: number;
  // Lens 2: 西欧精绘地图与生平导览
  activeEventId: string | null;
  activeStopIndex: number;
  tourActive: boolean;
  atlasLayers: AtlasMapLayers;
  // Lens 3: 五大交锋剧场 + 45° 海报
  activeDebateId: string;
  debateViewMode: DebateViewMode;
  // Lens 4: 三联典籍书架
  libraryShelf: LibraryShelf;
  activeWorkId: string;
  activeLetterId: string;
  activeConceptId: string;
  focusRequest: { entityId: string; nonce: number } | null;
}

const STORAGE_LENS_KEY = 'marx-atlas:v3:lens';

function readInitialLens(): LensId {
  try {
    const saved = window.localStorage.getItem(STORAGE_LENS_KEY);
    if (
      saved === 'constellation' ||
      saved === 'chronicle-atlas' ||
      saved === 'debates' ||
      saved === 'library'
    ) {
      return saved;
    }
  } catch {
    // 隐私模式忽略
  }
  return 'constellation';
}

type Listener = () => void;

class AtlasStore {
  private state: AtlasState = {
    loading: true,
    error: null,
    dataset: null,
    index: null,
    activeLens: readInitialLens(),
    cursorYear: 1883,
    timelineScope: 'lifetime',
    isPlaying: false,
    dossierStack: [],
    fullReaderTarget: null,
    searchOpen: false,
    aboutOpen: false,
    constellationMode: 'clusters',
    focusedClusterId: null,
    constellationFilters: {
      persons: true,
      works: true,
      letters: true,
      events: true,
      concepts: true,
      showSuccessors: false,
    },
    activePathId: null,
    activePathStopIndex: 0,
    activeEventId: null,
    activeStopIndex: 0,
    tourActive: false,
    atlasLayers: {
      persons: false,
      events: true,
      places: true,
      relations: false,
      migration: true,
      borders: true,
    },
    activeDebateId: 'debate-01-hegel-young-hegelians',
    debateViewMode: 'theatre',
    libraryShelf: 'works',
    activeWorkId: 'work-capital-v1',
    activeLetterId: 'letter-1881-zasulich',
    activeConceptId: 'concept-alienation',
    focusRequest: null,
  };

  private listeners = new Set<Listener>();

  getState(): AtlasState {
    return this.state;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private setState(patch: Partial<AtlasState>): void {
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn();
  }

  setDataset(dataset: AtlasDataset): void {
    this.setState({
      loading: false,
      error: null,
      dataset,
      index: buildAtlasIndex(dataset),
      activeWorkId:
        dataset.works.find((w) => w.id === 'work-capital-v1')?.id ?? dataset.works[0]?.id ?? '',
      activeLetterId: dataset.letters[0]?.id ?? '',
      activeConceptId: dataset.concepts[0]?.id ?? 'concept-alienation',
      activeDebateId: dataset.debates[0]?.id ?? 'debate-01-hegel-young-hegelians',
    });
  }

  setError(error: string): void {
    this.setState({ loading: false, error });
  }

  setActiveLens(lens: LensId): void {
    try {
      window.localStorage.setItem(STORAGE_LENS_KEY, lens);
    } catch {
      // ignore
    }
    const patch: Partial<AtlasState> = {
      activeLens: lens,
      fullReaderTarget: null,
      tourActive: lens === 'chronicle-atlas' ? this.state.tourActive : false,
      isPlaying: false,
    };
    // 专题 2「西欧流亡地图」严格锁定 1818–1883 历史国界，绝不穿帮 1924 苏联
    if (lens === 'chronicle-atlas') {
      patch.timelineScope = 'lifetime';
      patch.cursorYear = Math.max(1818, Math.min(1883, this.state.cursorYear));
    }
    this.setState(patch);
  }

  setCursorYear(year: number): void {
    // 镜头 2 强制钳制 1818–1883
    if (this.state.activeLens === 'chronicle-atlas') {
      this.setState({ cursorYear: Math.max(1818, Math.min(1883, year)) });
      return;
    }
    this.setState({ cursorYear: year });
  }

  setTimelineScope(scope: TimelineScope): void {
    if (this.state.activeLens === 'chronicle-atlas') {
      this.setState({
        timelineScope: 'lifetime',
        cursorYear: Math.max(1818, Math.min(1883, this.state.cursorYear)),
      });
      return;
    }
    const clampedYear =
      scope === 'lifetime'
        ? Math.max(1818, Math.min(1883, this.state.cursorYear))
        : Math.max(1770, Math.min(2005, this.state.cursorYear));
    this.setState({
      timelineScope: scope,
      cursorYear: scope === 'panoramic' && this.state.cursorYear === 1883 ? 2005 : clampedYear,
    });
  }

  setIsPlaying(playing: boolean): void {
    this.setState({ isPlaying: playing });
  }

  openDossier(item: SelectedDossierItem): void {
    const stack = this.state.dossierStack;
    const top = stack[stack.length - 1];
    if (top && top.kind === item.kind && top.id === item.id) {
      this.setState({ searchOpen: false });
      return;
    }
    this.setState({
      dossierStack: [...stack.slice(-15), item],
      searchOpen: false,
    });
  }

  popDossier(): void {
    const stack = this.state.dossierStack;
    if (stack.length <= 1) {
      this.setState({ dossierStack: [] });
      return;
    }
    this.setState({ dossierStack: stack.slice(0, -1) });
  }

  closeDossier(): void {
    this.setState({ dossierStack: [] });
  }

  openFullReader(target: FullReaderTarget): void {
    // 著作/书信/概念也可直接进入典籍精读库对应条目，人物全传则开启全幅精读覆层
    if (target.kind === 'work') {
      this.setState({
        activeLens: 'library',
        libraryShelf: 'works',
        activeWorkId: target.id,
        fullReaderTarget: null,
        dossierStack: [],
        searchOpen: false,
      });
      return;
    }
    if (target.kind === 'letter') {
      this.setState({
        activeLens: 'library',
        libraryShelf: 'letters',
        activeLetterId: target.id,
        fullReaderTarget: null,
        dossierStack: [],
        searchOpen: false,
      });
      return;
    }
    if (target.kind === 'concept') {
      this.setState({
        activeLens: 'library',
        libraryShelf: 'concepts',
        activeConceptId: target.id,
        fullReaderTarget: null,
        dossierStack: [],
        searchOpen: false,
      });
      return;
    }
    this.setState({
      fullReaderTarget: target,
      dossierStack: [],
      searchOpen: false,
    });
  }

  closeFullReader(): void {
    this.setState({ fullReaderTarget: null });
  }

  setSearchOpen(open: boolean): void {
    this.setState({ searchOpen: open });
  }

  setAboutOpen(open: boolean): void {
    this.setState({ aboutOpen: open });
  }

  // === Lens 1 控制 ===
  setConstellationMode(mode: ConstellationMode): void {
    this.setState({
      constellationMode: mode,
      focusedClusterId: mode === 'full' ? null : this.state.focusedClusterId,
    });
  }

  setFocusedCluster(clusterId: string | null): void {
    const patch: Partial<AtlasState> = {
      focusedClusterId: clusterId,
      constellationMode: 'clusters',
    };
    if (clusterId === 'cluster-successors') {
      patch.timelineScope = 'panoramic';
      patch.cursorYear = 2005;
    }
    this.setState(patch);
  }

  toggleConstellationFilter(key: keyof ConstellationFilters): void {
    const next = {
      ...this.state.constellationFilters,
      [key]: !this.state.constellationFilters[key],
    };
    const patch: Partial<AtlasState> = { constellationFilters: next };
    if (key === 'showSuccessors' && next.showSuccessors) {
      patch.timelineScope = 'panoramic';
      patch.cursorYear = 2005;
    }
    this.setState(patch);
  }

  // === 策展精读路线 ===
  startLearningPath(pathId: string): void {
    this.goLearningPathStop(pathId, 0);
  }

  goLearningPathStop(pathId: string, stopIndex: number): void {
    const pathObj = this.state.index?.learningPaths.get(pathId);
    if (!pathObj) return;
    const clampedIdx = Math.max(0, Math.min(pathObj.stops.length - 1, stopIndex));
    const stop = pathObj.stops[clampedIdx];
    const patch: Partial<AtlasState> = {
      activePathId: pathId,
      activePathStopIndex: clampedIdx,
      activeLens: stop.lens,
      fullReaderTarget: null,
      tourActive: false,
      searchOpen: false,
    };

    if (stop.lens === 'chronicle-atlas') {
      patch.timelineScope = 'lifetime';
      patch.cursorYear = Math.max(1818, Math.min(1883, stop.year ?? 1848));
      if (stop.target_kind === 'event') {
        patch.activeEventId = stop.target_id;
      }
      patch.focusRequest = { entityId: stop.target_id, nonce: Date.now() };
      patch.dossierStack = [
        { kind: stop.target_kind as SelectedDossierItem['kind'], id: stop.target_id },
      ];
    } else if (stop.lens === 'debates' && stop.target_kind === 'debate') {
      patch.activeDebateId = stop.target_id;
      patch.debateViewMode = 'theatre';
      patch.dossierStack = [];
    } else if (stop.lens === 'library') {
      patch.dossierStack = [];
      if (stop.target_kind === 'work') {
        patch.libraryShelf = 'works';
        patch.activeWorkId = stop.target_id;
      } else if (stop.target_kind === 'letter') {
        patch.libraryShelf = 'letters';
        patch.activeLetterId = stop.target_id;
      } else if (stop.target_kind === 'concept') {
        patch.libraryShelf = 'concepts';
        patch.activeConceptId = stop.target_id;
      }
    } else if (stop.target_kind !== 'debate') {
      patch.dossierStack = [{ kind: stop.target_kind, id: stop.target_id }];
      patch.focusRequest = { entityId: stop.target_id, nonce: Date.now() };
    }

    this.setState(patch);
  }

  closeLearningPath(): void {
    this.setState({ activePathId: null, activePathStopIndex: 0 });
  }

  // === Lens 3 控制 ===
  setActiveDebate(id: string): void {
    this.setState({ activeDebateId: id, debateViewMode: 'theatre' });
  }

  setDebateViewMode(mode: DebateViewMode): void {
    const patch: Partial<AtlasState> = { debateViewMode: mode };
    if (mode === 'poster') {
      patch.timelineScope = 'panoramic';
      patch.cursorYear = 2005;
    }
    this.setState(patch);
  }

  // === Lens 4 控制 ===
  setLibraryShelf(shelf: LibraryShelf): void {
    this.setState({ libraryShelf: shelf });
  }

  setActiveWork(id: string): void {
    this.setState({ activeWorkId: id, libraryShelf: 'works' });
  }

  setActiveLetter(id: string): void {
    this.setState({ activeLetterId: id, libraryShelf: 'letters' });
  }

  setActiveConcept(id: string): void {
    this.setState({ activeConceptId: id, libraryShelf: 'concepts' });
  }

  focusEventOnMap(eventId: string): void {
    const ev = this.state.index?.events.get(eventId);
    if (!ev) return;
    this.setState({
      activeLens: 'chronicle-atlas',
      fullReaderTarget: null,
      activeEventId: eventId,
      cursorYear: Math.max(1818, Math.min(1883, ev.year)),
      timelineScope: 'lifetime',
      focusRequest: { entityId: eventId, nonce: Date.now() },
    });
  }

  jumpToEntityInLens(entityId: string, lens: LensId): void {
    const entity = this.state.index?.allEntities.get(entityId);
    const patch: Partial<AtlasState> = {
      activeLens: lens,
      fullReaderTarget: null,
      focusRequest: { entityId, nonce: Date.now() },
    };
    if (lens === 'chronicle-atlas') {
      patch.timelineScope = 'lifetime';
      patch.cursorYear = Math.max(1818, Math.min(1883, this.state.cursorYear));
    }
    if (entity) {
      if (entity.type === 'concept' && lens === 'library') {
        patch.libraryShelf = 'concepts';
        patch.activeConceptId = entity.id;
        patch.dossierStack = [];
      }
      if (entity.type === 'work' && lens === 'library') {
        patch.libraryShelf = 'works';
        patch.activeWorkId = entity.id;
        patch.dossierStack = [];
      }
      if (entity.type === 'letter' && lens === 'library') {
        patch.libraryShelf = 'letters';
        patch.activeLetterId = entity.id;
        patch.dossierStack = [];
      }
      if (entity.type === 'claim' && lens === 'debates') {
        patch.debateViewMode = 'poster';
        patch.timelineScope = 'panoramic';
        patch.cursorYear = 2005;
      }
      if (entity.type === 'person' && entity.group === 'successors' && lens === 'constellation') {
        patch.constellationFilters = {
          ...this.state.constellationFilters,
          showSuccessors: true,
        };
        patch.focusedClusterId = 'cluster-successors';
        patch.timelineScope = 'panoramic';
        patch.cursorYear = 2005;
      }
      if (entity.type === 'event') {
        patch.activeEventId = entity.id;
        patch.cursorYear = Math.max(1818, Math.min(1883, entity.year));
      }
    }
    this.setState(patch);
  }

  setTourState(active: boolean, stopIndex?: number): void {
    const idx = stopIndex ?? this.state.activeStopIndex;
    const stop = this.state.dataset?.itinerary[idx];
    this.setState({
      tourActive: active,
      activeStopIndex: idx,
      ...(stop
        ? {
            cursorYear: Math.min(1883, Math.max(1818, stop.year_start)),
            timelineScope: 'lifetime',
            activeEventId: stop.key_event_ids[0] ?? null,
            focusRequest: { entityId: stop.place_id, nonce: Date.now() },
          }
        : {}),
    });
  }

  toggleAtlasLayer(key: keyof AtlasMapLayers): void {
    this.setState({
      atlasLayers: {
        ...this.state.atlasLayers,
        [key]: !this.state.atlasLayers[key],
      },
    });
  }
}

export const atlasStore = new AtlasStore();

export function useAtlasStore(): AtlasState {
  const [snap, setSnap] = useState<AtlasState>(() => atlasStore.getState());
  useEffect(() => atlasStore.subscribe(() => setSnap(atlasStore.getState())), []);
  return snap;
}
