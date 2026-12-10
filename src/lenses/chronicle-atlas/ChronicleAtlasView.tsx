// Marx Atlas v3 · 专题 2「19 世纪西欧精绘流亡地图与生平编年」（Chronicle & Exile Atlas）
// - 彻底抛弃 geoSatellite 球面投影，改用 d3.geoConicConformal 西欧—中欧专属精绘投影（核心区占 ~78% 画幅）
// - 右下角独立线框「第 12 站 · 1882 阿尔及尔疗养」北非地中海插图框（Inset Map）
// - 严格锁定 1818–1883 历史政区（绝不再现 1924 年“苏联”穿帮），配四时代快捷切换
// - 保留左栏 32 件生平编年 + B-7 三层防线点选 + 「▶ 生平导览」13 站丝滑漫游

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import { geoCentroid, geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import 'd3-transition';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Minus,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../../state/store.ts';
import {
  ALGIERS_PLACE_ID,
  clampExileMapYear,
  createAlgiersInsetProjection,
  createWesternEuropeProjection,
  HISTORICAL_BORDER_PRESETS,
} from '../../lib/europe-projection.ts';
import { filterBordersAtYear, loadBorders } from '../../lib/historical-borders.ts';
import { borderDisplayName } from '../../lib/border-names-zh.ts';
import { EVENT_CATEGORY_LABELS } from '../../types/atlas.ts';

interface LabelOffset {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
}

const PLACE_LABEL_OFFSETS: Record<string, LabelOffset> = {
  'place-manchester': { dx: -13, dy: -8, anchor: 'end' },
  'place-london': { dx: -16, dy: 5, anchor: 'end' },
  'place-highgate': { dx: 13, dy: -12, anchor: 'start' },
  'place-paris': { dx: -14, dy: 16, anchor: 'end' },
  'place-brussels': { dx: -14, dy: -3, anchor: 'end' },
  'place-the-hague': { dx: -13, dy: -10, anchor: 'end' },
  'place-cologne': { dx: 14, dy: -13, anchor: 'start' },
  'place-bonn': { dx: 16, dy: 7, anchor: 'start' },
  'place-trier': { dx: -13, dy: 18, anchor: 'end' },
  'place-bad-kreuznach': { dx: 14, dy: 17, anchor: 'start' },
  'place-hamburg': { dx: 0, dy: -15, anchor: 'middle' },
  'place-jena': { dx: -11, dy: 19, anchor: 'end' },
  'place-karlsbad': { dx: 13, dy: 16, anchor: 'start' },
  'place-berlin': { dx: 14, dy: 4, anchor: 'start' },
};

const STOP_CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩', '⑪', '⑫', '⑬'];

const MAP_W = 1040;
const MAP_H = 680;
const INSET_W = 212;
const INSET_H = 122;

export function ChronicleAtlasView() {
  const {
    dataset,
    index,
    cursorYear,
    activeEventId,
    activeStopIndex,
    tourActive,
    atlasLayers,
    dossierStack,
    focusRequest,
  } = useAtlasStore();

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const [bordersFc, setBordersFc] = useState<GeoJSON.FeatureCollection | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [eraFilter, setEraFilter] = useState<string>('all');
  const [zoomK, setZoomK] = useState(1);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    kicker: string;
    title: string;
    sub: string;
  } | null>(null);

  const mapYear = clampExileMapYear(cursorYear);
  const selectedId = dossierStack[dossierStack.length - 1]?.id ?? null;

  // 异步载入 312KB CShapes 历史欧洲国界 TopoJSON
  useEffect(() => {
    let alive = true;
    loadBorders()
      .then((fc) => {
        if (alive) setBordersFc(fc);
      })
      .catch(() => {
        // 离线兜底保持地图点位与轨迹可用
      });
    return () => {
      alive = false;
    };
  }, []);

  // 主图西欧兰伯特等角圆锥投影 & 阿尔及尔插图框投影
  const europeProjection = useMemo(() => createWesternEuropeProjection(MAP_W, MAP_H), []);
  const algiersProjection = useMemo(() => createAlgiersInsetProjection(INSET_W, INSET_H), []);
  const europePathGen = useMemo(() => geoPath(europeProjection), [europeProjection]);
  const algiersPathGen = useMemo(() => geoPath(algiersProjection), [algiersProjection]);

  const graticuleD = useMemo(
    () => europePathGen(geoGraticule().step([4, 2])()) ?? '',
    [europePathGen],
  );

  // 严格按 1818–1883 切片历史欧洲国界
  const activeBorders = useMemo(() => {
    if (!bordersFc) return null;
    return filterBordersAtYear(bordersFc, mapYear);
  }, [bordersFc, mapYear]);

  // 仅保留投影面积足够大且重心互不碰撞的 19 世纪欧洲国家名（杜绝 1818 德意志微邦密密麻麻叠字）
  const stateLabels = useMemo(() => {
    if (!activeBorders) return [];
    const candidates: Array<{ name: string; x: number; y: number; area: number }> = [];
    const seen = new Set<string>();
    for (const f of activeBorders.features) {
      const rawName = String((f.properties as Record<string, unknown>)?.['Name'] ?? '');
      if (!rawName) continue;
      const zh = borderDisplayName(rawName);
      if (!zh || seen.has(zh)) continue;
      const b = europePathGen.bounds(f as GeoPermissibleObjects);
      const bw = b[1][0] - b[0][0];
      const bh = b[1][1] - b[0][1];
      if (!Number.isFinite(bw) || !Number.isFinite(bh) || bw < 68 || bh < 42) continue;
      const centroid = geoCentroid(f as GeoPermissibleObjects);
      if (!Number.isFinite(centroid[0]) || !Number.isFinite(centroid[1])) continue;
      const pt = europeProjection(centroid);
      if (!pt) continue;
      if (pt[0] < 70 || pt[0] > MAP_W - 70 || pt[1] < 65 || pt[1] > MAP_H - 65) continue;
      seen.add(zh);
      candidates.push({ name: zh, x: pt[0], y: pt[1], area: bw * bh });
    }
    candidates.sort((a, b) => b.area - a.area);
    const placed: Array<{ name: string; x: number; y: number }> = [];
    for (const c of candidates) {
      if (placed.some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 92)) continue;
      placed.push({ name: c.name, x: c.x, y: c.y });
    }
    return placed;
  }, [activeBorders, europeProjection, europePathGen]);

  // 阿尔及尔插图框中的北非/地中海国界路径与阿尔及尔点位
  const algiersPlace = index?.places.get(ALGIERS_PLACE_ID) ?? null;
  const algiersInsetPoint = useMemo(() => {
    if (!algiersPlace) return null;
    return algiersProjection([algiersPlace.lat_lng[1], algiersPlace.lat_lng[0]]);
  }, [algiersPlace, algiersProjection]);

  // 主图欧洲地点投影坐标（排除阿尔及尔，阿尔及尔在独立插图框渲染）
  const europePlaces = useMemo(() => {
    if (!dataset) return [];
    const stopOrderByPlace = new Map<string, number[]>();
    for (const stop of dataset.itinerary) {
      const arr = stopOrderByPlace.get(stop.place_id) ?? [];
      arr.push(stop.order);
      stopOrderByPlace.set(stop.place_id, arr);
    }

    return dataset.places
      .filter((p) => p.id !== ALGIERS_PLACE_ID)
      .map((p) => {
        const xy = europeProjection([p.lat_lng[1], p.lat_lng[0]]);
        const orders = stopOrderByPlace.get(p.id) ?? [];
        const firstYear = p.stay_periods[0]?.start ?? 1818;
        const nudgeX = p.id === 'place-highgate' ? 12 : 0;
        const nudgeY = p.id === 'place-highgate' ? -12 : 0;
        return {
          place: p,
          x: xy ? xy[0] + nudgeX : -999,
          y: xy ? xy[1] + nudgeY : -999,
          orders,
          firstYear,
          offset: PLACE_LABEL_OFFSETS[p.id] ?? { dx: 12, dy: 4, anchor: 'start' as const },
        };
      })
      .filter(
        (item) => item.x >= -40 && item.x <= MAP_W + 40 && item.y >= -40 && item.y <= MAP_H + 40,
      );
  }, [dataset, europeProjection]);

  // 欧洲段流亡迁移轨迹（含第 1–11 站 + 第 13 站；第 11→12→13 经阿尔及尔标为虚线提示南下地中海）
  const migrationSegments = useMemo(() => {
    if (!dataset || !index) return [];
    const segs: Array<{
      id: string;
      d: string;
      year: number;
      toAlgiers: boolean;
      stopIndex: number;
    }> = [];

    for (let i = 0; i < dataset.itinerary.length - 1; i++) {
      const fromStop = dataset.itinerary[i];
      const toStop = dataset.itinerary[i + 1];
      if (fromStop.place_id === ALGIERS_PLACE_ID || toStop.place_id === ALGIERS_PLACE_ID) {
        // 用柔和虚线从伦敦/海牙向右下插图框方向示意 1882 南下阿尔及尔
        if (toStop.place_id === ALGIERS_PLACE_ID) {
          const pFrom = index.places.get(fromStop.place_id);
          const xyFrom = pFrom ? europeProjection([pFrom.lat_lng[1], pFrom.lat_lng[0]]) : null;
          if (xyFrom) {
            const x2 = MAP_W - 115;
            const y2 = MAP_H - 96;
            const cx = (xyFrom[0] + x2) / 2 + 40;
            const cy = (xyFrom[1] + y2) / 2;
            segs.push({
              id: `seg-${fromStop.id}-${toStop.id}`,
              d: `M ${xyFrom[0]} ${xyFrom[1]} Q ${cx} ${cy} ${x2} ${y2}`,
              year: toStop.year_start,
              toAlgiers: true,
              stopIndex: i + 1,
            });
          }
        }
        continue;
      }

      const p1 = index.places.get(fromStop.place_id);
      const p2 = index.places.get(toStop.place_id);
      if (!p1 || !p2) continue;
      const xy1 = europeProjection([p1.lat_lng[1], p1.lat_lng[0]]);
      const xy2 = europeProjection([p2.lat_lng[1], p2.lat_lng[0]]);
      if (!xy1 || !xy2) continue;

      const dx = xy2[0] - xy1[0];
      const dy = xy2[1] - xy1[1];
      const dist = Math.hypot(dx, dy);
      if (dist < 4) continue;
      // 柔和二次贝塞尔弧线，防止往返路段重叠（如科隆⇄布鲁塞尔）
      const bend = (i % 2 === 0 ? 1 : -1) * Math.min(36, dist * 0.16);
      const mx = (xy1[0] + xy2[0]) / 2 - (dy / dist) * bend;
      const my = (xy1[1] + xy2[1]) / 2 + (dx / dist) * bend;
      segs.push({
        id: `seg-${fromStop.id}-${toStop.id}`,
        d: `M ${xy1[0]} ${xy1[1]} Q ${mx} ${my} ${xy2[0]} ${xy2[1]}`,
        year: toStop.year_start,
        toAlgiers: false,
        stopIndex: i + 1,
      });
    }
    return segs;
  }, [dataset, index, europeProjection]);

  // 可选叠加：思想圈同时代人物活动地（非马克思本人，避开阿尔及尔外溢）
  const europePersons = useMemo(() => {
    if (!dataset || !atlasLayers.persons) return [];
    return dataset.persons
      .filter((p) => p.id !== 'person-marx' && p.group !== 'successors')
      .map((p, idx) => {
        const xy = europeProjection([p.main_location_lat_lng[1], p.main_location_lat_lng[0]]);
        if (!xy) return null;
        // 轻微径向偏移避免与城市中心主点叠压
        const a = (idx * 2.399) % (Math.PI * 2);
        return {
          person: p,
          x: xy[0] + Math.cos(a) * 14,
          y: xy[1] + Math.sin(a) * 14,
        };
      })
      .filter(
        (x): x is { person: (typeof dataset.persons)[number]; x: number; y: number } =>
          Boolean(x) && x!.x > 25 && x!.x < MAP_W - 25 && x!.y > 25 && x!.y < MAP_H - 25,
      );
  }, [dataset, atlasLayers.persons, europeProjection]);

  // 初始化 d3-zoom（显式像素 extent，杜绝 Chrome SVGLength 报错）
  function resetMapZoom(animate = false) {
    const svgEl = svgRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !zb) return;
    const sel = select(svgEl);
    if (animate) {
      sel.transition().duration(420).call(zb.transform, zoomIdentity);
    } else {
      sel.call(zb.transform, zoomIdentity);
    }
  }

  function focusOnPoint(x: number, y: number, scale = 1.95) {
    const svgEl = svgRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !zb) return;
    const tx = MAP_W / 2 - x * scale;
    const ty = MAP_H / 2 - y * scale;
    select(svgEl)
      .transition()
      .duration(560)
      .call(zb.transform, zoomIdentity.translate(tx, ty).scale(scale));
  }

  useEffect(() => {
    const svgEl = svgRef.current;
    const stageEl = stageRef.current;
    if (!svgEl || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(400, rect.width);
    const h = Math.max(300, rect.height);

    const zb = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [w, h],
      ])
      .scaleExtent([0.85, 5.0])
      .on('zoom', (event) => {
        const g = svgEl.querySelector<SVGGElement>('g.europe-zoom-root');
        if (g) g.setAttribute('transform', event.transform.toString());
        setZoomK(event.transform.k);
      });

    zoomRef.current = zb;
    select(svgEl).call(zb);

    const ro = new ResizeObserver(() => {
      const r = stageEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        zb.extent([
          [0, 0],
          [r.width, r.height],
        ]);
      }
    });
    ro.observe(stageEl);

    return () => {
      ro.disconnect();
      select(svgEl).on('.zoom', null);
    };
  }, []);

  // 响应外部聚焦请求（点击左栏编年事件、抽屉「地图定位」或生平导览换站）
  useEffect(() => {
    if (!focusRequest || !index) return;
    const entity = index.allEntities.get(focusRequest.entityId);
    if (!entity) return;

    let placeId: string | null = null;
    if (entity.type === 'place') placeId = entity.id;
    else if (entity.type === 'event') placeId = entity.place_id;
    else if (entity.type === 'work' || entity.type === 'letter') placeId = entity.place_id;

    if (placeId === ALGIERS_PLACE_ID) {
      resetMapZoom(true);
      return;
    }

    if (placeId) {
      const target = europePlaces.find((p) => p.place.id === placeId);
      if (target) {
        focusOnPoint(target.x, target.y, 1.9);
      }
    } else if (entity.type === 'person') {
      const xy = europeProjection([
        entity.main_location_lat_lng[1],
        entity.main_location_lat_lng[0],
      ]);
      if (xy && xy[0] > 0 && xy[0] < MAP_W && xy[1] > 0 && xy[1] < MAP_H) {
        focusOnPoint(xy[0], xy[1], 1.8);
      }
    }
  }, [focusRequest, index, europePlaces, europeProjection]);

  // 自动导览计时推进（13 站）
  useEffect(() => {
    if (!tourActive || !dataset) return;
    const timer = window.setInterval(() => {
      const st = atlasStore.getState();
      if (!st.tourActive) return;
      const nextIdx = st.activeStopIndex + 1;
      if (nextIdx >= dataset.itinerary.length) {
        atlasStore.setTourState(false, st.activeStopIndex);
      } else {
        atlasStore.setTourState(true, nextIdx);
      }
    }, 5200);
    return () => window.clearInterval(timer);
  }, [tourActive, dataset]);

  if (!dataset || !index) return null;

  const activeStop = dataset.itinerary[activeStopIndex] ?? dataset.itinerary[0];
  const isAlgiersActive =
    selectedId === ALGIERS_PLACE_ID ||
    (tourActive && activeStop?.place_id === ALGIERS_PLACE_ID) ||
    activeEventId === 'event-1882-algiers-journey';

  // 左栏 32 件生平编年按四时代分组
  const eventsByEra = dataset.eras
    .filter((era) => eraFilter === 'all' || era.id === eraFilter)
    .map((era) => ({
      era,
      events: dataset.events.filter((e) => e.era_id === era.id).sort((a, b) => a.year - b.year),
    }));

  // B-7 三层防线安全点击检测
  function onMarkerPointerDown(ev: PointerEvent) {
    pointerDownPosRef.current = { x: ev.clientX, y: ev.clientY };
  }

  function isCleanClick(ev: MouseEvent): boolean {
    const start = pointerDownPosRef.current;
    if (!start) return true;
    return Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 7;
  }

  function nudgeZoom(factor: number) {
    const svgEl = svgRef.current;
    const zb = zoomRef.current;
    if (!svgEl || !zb) return;
    select(svgEl).transition().duration(220).call(zb.scaleBy, factor);
  }

  return (
    <section
      class={`lens-stage chronicle-atlas-layout${sidebarOpen ? '' : ' panel-collapsed'}`}
      data-lens="chronicle-atlas"
      aria-label="19 世纪西欧精绘流亡地图与生平编年"
    >
      {/* 左栏 · 32 件考证生平编年 */}
      <aside class="chronicle-sidebar" aria-label="马克思生平编年">
        <div class="chronicle-header">
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '16px',
                fontWeight: 700,
                color: '#f4ede0',
              }}
            >
              马克思生平编年 (1818–1883)
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                color: '#a3adbd',
              }}
            >
              {dataset.events.length} 件大事 · {dataset.itinerary.length} 站流亡轨迹
            </div>
          </div>

          <button
            type="button"
            class="tour-btn"
            onClick={() => {
              if (tourActive) {
                atlasStore.setTourState(false);
              } else {
                atlasStore.setTourState(true, 0);
              }
            }}
          >
            {tourActive ? <Pause size={13} /> : <Play size={13} />}
            <span>{tourActive ? '暂停导览' : '生平导览'}</span>
          </button>
        </div>

        {/* 四时期快速过滤 */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px',
            padding: '8px 12px',
            borderBottom: '1px solid rgba(201, 169, 110, 0.2)',
            background: '#111825',
          }}
        >
          <button
            type="button"
            class="filter-pill"
            aria-pressed={eraFilter === 'all' ? 'true' : 'false'}
            onClick={() => setEraFilter('all')}
          >
            全部四时期
          </button>
          {dataset.eras.map((era) => (
            <button
              key={era.id}
              type="button"
              class="filter-pill"
              aria-pressed={eraFilter === era.id ? 'true' : 'false'}
              onClick={() => setEraFilter(era.id)}
            >
              <span class="filter-dot" style={{ background: era.color }} />
              <span>{era.short_label}</span>
            </button>
          ))}
        </div>

        <div class="chronicle-list">
          {eventsByEra.map(({ era, events }) => (
            <div key={era.id}>
              <div class="chronicle-era-head" style={{ borderLeftColor: era.color }}>
                <span>{era.name_zh}</span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10.5px',
                    color: '#cbb486',
                  }}
                >
                  {era.year_start}–{era.year_end}
                </span>
              </div>
              {events.map((ev) => {
                const place = index.places.get(ev.place_id);
                const isActive = activeEventId === ev.id || selectedId === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    class={`chronicle-event-card${isActive ? ' active' : ''}`}
                    onClick={() => {
                      atlasStore.focusEventOnMap(ev.id);
                      atlasStore.openDossier({ kind: 'event', id: ev.id });
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        color: '#e8c98a',
                        marginBottom: '3px',
                      }}
                    >
                      <span>{ev.date_label}</span>
                      <span style={{ color: '#97a3b4' }}>
                        {place?.name_zh} · {EVENT_CATEGORY_LABELS[ev.category]}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#f3ede2' }}>
                      {ev.name_zh}
                    </div>
                    <div
                      style={{
                        marginTop: '3px',
                        fontSize: '12px',
                        color: '#b5bfce',
                        lineHeight: 1.5,
                      }}
                    >
                      {ev.description.slice(0, 56)}…
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* 右栏 · 19 世纪普鲁士深海 × 浮雕羊皮纸西欧流亡地图 */}
      <div
        ref={stageRef}
        style={{
          position: 'relative',
          minWidth: 0,
          minHeight: 0,
          overflow: 'hidden',
          background: '#132232',
        }}
      >
        {/* 顶部统一单行悬浮条：左侧图层控制 + 右侧 1818–1883 四时代政区预设（零重叠） */}
        <div
          class="canvas-toolbar"
          style={{ width: 'calc(100% - 28px)', left: '14px', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' }}>
            <div class="toolbar-group">
              <button
                type="button"
                class="filter-pill"
                onClick={() => setSidebarOpen((v) => !v)}
                title={sidebarOpen ? '收起编年侧栏' : '展开编年侧栏'}
              >
                {sidebarOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
                <span>{sidebarOpen ? '收起编年' : '展开编年'}</span>
              </button>
            </div>

            <div class="toolbar-group">
              {(
                [
                  ['borders', '国界', '#8c7a64'],
                  ['migration', '流亡路', '#8b2635'],
                  ['places', '城址', '#b85328'],
                  ['persons', '人物', '#5b3a8c'],
                ] as const
              ).map(([key, label, col]) => (
                <button
                  key={key}
                  type="button"
                  class="filter-pill"
                  aria-pressed={atlasLayers[key] ? 'true' : 'false'}
                  onClick={() => atlasStore.toggleAtlasLayer(key)}
                >
                  <span class="filter-dot" style={{ background: col }} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            class="toolbar-group"
            role="group"
            aria-label="19 世纪历史国界年代预设"
            style={{ gap: '3px' }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                color: '#d9be86',
                padding: '0 6px',
              }}
            >
              {mapYear}年政区
            </span>
            {HISTORICAL_BORDER_PRESETS.map((preset) => (
              <button
                key={preset.year}
                type="button"
                class={`map-era-btn${Math.abs(mapYear - preset.year) <= 3 ? ' active' : ''}`}
                title={`${preset.label}：${preset.note}`}
                onClick={() => atlasStore.setCursorYear(preset.year)}
              >
                {preset.year}
              </button>
            ))}
          </div>
        </div>

        {/* 西欧兰伯特等角圆锥投影主画布（普鲁士深海 × 羊皮纸浮雕大陆 · 全量 kebab-case SVG 属性） */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
          style={{ display: 'block', cursor: 'grab', userSelect: 'none' }}
        >
          <defs>
            {/* 19 世纪普鲁士深蓝海洋渐变 */}
            <radialGradient id="sea-prussian-depth" cx="46%" cy="48%" r="68%">
              <stop offset="0%" stop-color="#1e354c" />
              <stop offset="55%" stop-color="#16283b" />
              <stop offset="100%" stop-color="#0f1c2b" />
            </radialGradient>

            {/* 海岸微浮雕阴影，让羊皮纸欧洲大陆跃出普鲁士海面 */}
            <filter id="land-relief-shadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="3.2"
                flood-color="#071019"
                flood-opacity="0.52"
              />
            </filter>

            <marker
              id="exile-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#d13946" />
            </marker>
          </defs>

          <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="url(#sea-prussian-depth)" />

          <g class="europe-zoom-root">
            {/* 细古铜金经纬网 */}
            <path
              d={graticuleD}
              fill="none"
              stroke="#c9a96e"
              stroke-opacity="0.18"
              stroke-width="0.65"
            />

            {/* 北海镀金古典航海罗盘玫瑰 */}
            {(() => {
              const cp = europeProjection([3.1, 55.1]);
              if (!cp) return null;
              return (
                <g
                  class="map-compass-rose"
                  transform={`translate(${cp[0]}, ${cp[1]})`}
                  pointer-events="none"
                  opacity="0.72"
                >
                  <circle
                    r="31"
                    fill="none"
                    stroke="#c9a96e"
                    stroke-width="0.9"
                    stroke-opacity="0.55"
                  />
                  <circle
                    r="26"
                    fill="none"
                    stroke="#c9a96e"
                    stroke-width="0.7"
                    stroke-dasharray="2 3"
                    stroke-opacity="0.45"
                  />
                  {/* 主四向针（金亮 / 暗金刻面） */}
                  <polygon points="0,-30 4.5,-5 0,0" fill="#e9cf98" />
                  <polygon points="0,-30 -4.5,-5 0,0" fill="#9c7c42" />
                  <polygon points="0,30 4.5,5 0,0" fill="#9c7c42" />
                  <polygon points="0,30 -4.5,5 0,0" fill="#e9cf98" />
                  <polygon points="30,0 5,4.5 0,0" fill="#9c7c42" />
                  <polygon points="30,0 5,-4.5 0,0" fill="#e9cf98" />
                  <polygon points="-30,0 -5,4.5 0,0" fill="#e9cf98" />
                  <polygon points="-30,0 -5,-4.5 0,0" fill="#9c7c42" />
                  {/* 次四向斜针 */}
                  <polygon points="18,-18 4,-1.5 0,0" fill="#c9a96e" fill-opacity="0.65" />
                  <polygon points="-18,-18 -4,-1.5 0,0" fill="#c9a96e" fill-opacity="0.65" />
                  <polygon points="18,18 4,1.5 0,0" fill="#c9a96e" fill-opacity="0.65" />
                  <polygon points="-18,18 -4,1.5 0,0" fill="#c9a96e" fill-opacity="0.65" />
                  <circle r="3.2" fill="#f3dfb3" stroke="#16283b" stroke-width="1" />
                  <text
                    y="-35"
                    text-anchor="middle"
                    font-family="var(--font-display)"
                    font-size="10"
                    font-weight="700"
                    fill="#e9cf98"
                  >
                    N
                  </text>
                  <text
                    y="43"
                    text-anchor="middle"
                    font-family="var(--font-display)"
                    font-size="9"
                    fill="#c9a96e"
                  >
                    S
                  </text>
                  <text
                    x="39"
                    y="3.5"
                    text-anchor="middle"
                    font-family="var(--font-display)"
                    font-size="9"
                    fill="#c9a96e"
                  >
                    E
                  </text>
                  <text
                    x="-39"
                    y="3.5"
                    text-anchor="middle"
                    font-family="var(--font-display)"
                    font-size="9"
                    fill="#c9a96e"
                  >
                    W
                  </text>
                </g>
              );
            })()}

            {/* 1818–1883 CShapes 历史欧洲政区（温暖羊皮纸浮雕质感） */}
            {atlasLayers.borders && activeBorders && (
              <g class="europe-borders" filter="url(#land-relief-shadow)">
                {activeBorders.features.map((f, idx) => {
                  const d = europePathGen(f as GeoPermissibleObjects);
                  if (!d) return null;
                  const rawName = String((f.properties as Record<string, unknown>)?.['Name'] ?? '');
                  const isPrussiaOrGermany = /Prussia|Germany/i.test(rawName);
                  const isFrance = /France/i.test(rawName);
                  const isUK = /United Kingdom/i.test(rawName);
                  const fill = isPrussiaOrGermany
                    ? '#ece2cd'
                    : isFrance
                      ? '#f4eee0'
                      : isUK
                        ? '#e8decb'
                        : '#efe7d5';
                  return (
                    <path
                      key={`${rawName}-${idx}`}
                      class="state-border"
                      d={d}
                      fill={fill}
                      stroke="#7a6852"
                      stroke-width="0.95"
                    />
                  );
                })}
              </g>
            )}

            {/* 19 世纪欧洲国家名（深褐古典版画字，高对比零叠字） */}
            {atlasLayers.borders && (
              <g class="europe-state-labels" pointer-events="none">
                {stateLabels.map((lbl) => (
                  <text
                    key={lbl.name}
                    x={lbl.x}
                    y={lbl.y}
                    text-anchor="middle"
                    font-family="var(--font-display)"
                    font-size="13.5"
                    font-weight="600"
                    letter-spacing="0.22em"
                    fill="#4c3e2f"
                    fill-opacity="0.88"
                    stroke="#f3ece0"
                    stroke-width="3.4"
                    stroke-linejoin="round"
                    paint-order="stroke"
                  >
                    {lbl.name}
                  </text>
                ))}
              </g>
            )}

            {/* 13 站流亡迁移发光朱砂弧线 */}
            {atlasLayers.migration && (
              <g class="europe-migration" pointer-events="none">
                {migrationSegments.map((seg) => {
                  const reached = seg.year <= mapYear;
                  const isCurrentTourSeg = tourActive && seg.stopIndex === activeStopIndex;
                  return (
                    <g key={seg.id}>
                      {(reached || isCurrentTourSeg) && (
                        <path
                          d={seg.d}
                          fill="none"
                          stroke="#e64e5a"
                          stroke-width={isCurrentTourSeg ? 6.5 : 4.6}
                          stroke-opacity={isCurrentTourSeg ? 0.34 : 0.16}
                        />
                      )}
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#c42f3b"
                        stroke-width={isCurrentTourSeg ? 3 : reached ? 2.15 : 1.1}
                        stroke-dasharray={seg.toAlgiers ? '6 5' : reached ? undefined : '4 4'}
                        stroke-opacity={isCurrentTourSeg ? 0.98 : reached ? 0.88 : 0.32}
                        marker-end={reached && !seg.toAlgiers ? 'url(#exile-arrow)' : undefined}
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* 可选叠加：思想圈同时代人物 */}
            {atlasLayers.persons && (
              <g class="europe-persons">
                {europePersons.map(({ person, x, y }) => (
                  <g
                    key={person.id}
                    class="geo-person"
                    data-entity-id={person.id}
                    transform={`translate(${x}, ${y})`}
                    style={{ cursor: 'pointer' }}
                    onPointerDown={onMarkerPointerDown}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      if (!isCleanClick(ev)) return;
                      atlasStore.openDossier({ kind: 'person', id: person.id });
                    }}
                    onMouseEnter={(ev) => {
                      const r = stageRef.current?.getBoundingClientRect();
                      if (r) {
                        setTooltip({
                          x: ev.clientX - r.left + 14,
                          y: ev.clientY - r.top - 12,
                          kicker: `${person.main_place_label} · ${person.birth_year}–${person.death_year ?? ''}`,
                          title: person.name_zh,
                          sub: person.role_summary,
                        });
                      }
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    <circle r="11" fill="transparent" />
                    <circle r="4.5" fill="#5b3a8c" stroke="#fcfaf4" stroke-width="1.5" />
                  </g>
                ))}
              </g>
            )}

            {/* 14 个西欧—中欧历史流亡城址（零踩踏 + B-7 三层防线） */}
            {atlasLayers.places && (
              <g class="europe-places">
                {europePlaces.map(({ place, x, y, orders, firstYear, offset }) => {
                  const isReached = firstYear <= mapYear;
                  const isMajor =
                    place.id === 'place-london' ||
                    place.id === 'place-paris' ||
                    place.id === 'place-brussels' ||
                    place.id === 'place-trier' ||
                    place.id === 'place-cologne' ||
                    place.id === 'place-berlin';
                  const isSelected =
                    selectedId === place.id ||
                    (tourActive && activeStop?.place_id === place.id) ||
                    (activeEventId !== null &&
                      index.events.get(activeEventId)?.place_id === place.id);
                  const r = isSelected ? 10 : isMajor ? 8 : 6.2;
                  const primaryOrder = orders[0];

                  return (
                    <g
                      key={place.id}
                      class="geo-place"
                      data-entity-id={place.id}
                      transform={`translate(${x}, ${y})`}
                      style={{ cursor: 'pointer' }}
                      onPointerDown={onMarkerPointerDown}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (!isCleanClick(ev)) return;
                        atlasStore.openDossier({ kind: 'place', id: place.id });
                      }}
                      onMouseEnter={(ev) => {
                        const rect = stageRef.current?.getBoundingClientRect();
                        if (rect) {
                          setTooltip({
                            x: Math.min(rect.width - 280, ev.clientX - rect.left + 14),
                            y: Math.max(12, ev.clientY - rect.top - 12),
                            kicker: `${place.country_hist} · ${place.stay_periods[0]?.label ?? ''}`,
                            title: `${primaryOrder ? `${STOP_CIRCLED[primaryOrder - 1]} ` : ''}${place.name_zh} (${place.name_orig})`,
                            sub: place.significance.slice(0, 72) + '…',
                          });
                        }
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    >
                      {/* B-7 透明扩大命中热区 */}
                      <circle r="19" fill="transparent" />

                      {/* 选中脉冲环 */}
                      {isSelected && (
                        <circle
                          r={r + 7}
                          fill="rgba(196, 47, 59, 0.2)"
                          stroke="#d13946"
                          stroke-width="1.8"
                          pointer-events="none"
                        />
                      )}

                      {/* 主城址朱砂封蜡圆徽 */}
                      <circle
                        r={r}
                        fill={isSelected ? '#c42f3b' : isReached ? '#b52b32' : '#7d684a'}
                        fill-opacity={isReached ? 0.96 : 0.62}
                        stroke="#fbf7ee"
                        stroke-width="2"
                        pointer-events="none"
                      />

                      {/* 站序数字 */}
                      {primaryOrder && isMajor && (
                        <text
                          text-anchor="middle"
                          dy="0.34em"
                          fill="#fbf7ee"
                          font-family="var(--font-mono)"
                          font-size="8.8"
                          font-weight="700"
                          pointer-events="none"
                        >
                          {primaryOrder}
                        </text>
                      )}

                      {/* 象牙白高对比城市名牌（WCAG AAA 绝不与边界或海面产生色差冲突） */}
                      {(() => {
                        const labelText = `${primaryOrder ? `${STOP_CIRCLED[primaryOrder - 1]} ` : ''}${place.name_zh}`;
                        const estW = Math.max(46, labelText.length * (isMajor ? 11.5 : 10.2) + 12);
                        const boxH = isMajor || isSelected ? 21 : 19;
                        const boxX =
                          offset.anchor === 'end'
                            ? offset.dx - estW + 4
                            : offset.anchor === 'middle'
                              ? offset.dx - estW / 2
                              : offset.dx - 4;
                        const boxY = offset.dy - boxH * 0.72;
                        return (
                          <g pointer-events="none">
                            <rect
                              x={boxX}
                              y={boxY}
                              width={estW}
                              height={boxH}
                              rx="4"
                              fill="#fcf9f2"
                              fill-opacity="0.94"
                              stroke={isSelected ? '#b52b32' : 'rgba(122, 104, 82, 0.42)'}
                              stroke-width={isSelected ? 1.2 : 0.8}
                            />
                            <text
                              x={offset.dx}
                              y={offset.dy}
                              text-anchor={offset.anchor}
                              font-family="var(--font-serif)"
                              font-size={isMajor || isSelected ? 12.5 : 11}
                              font-weight={isMajor || isSelected ? 700 : 600}
                              fill={isSelected ? '#9e1f26' : '#141210'}
                            >
                              {labelText}
                            </text>
                          </g>
                        );
                      })()}
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        </svg>

        {/* 左下缩放控件 */}
        <div class="canvas-zoom-box" aria-label="地图缩放控制">
          <button
            type="button"
            class="canvas-zoom-btn"
            aria-label="放大地图"
            onClick={() => nudgeZoom(1.3)}
          >
            <Plus size={14} />
          </button>
          <span class="canvas-zoom-val">{Math.round(zoomK * 100)}%</span>
          <button
            type="button"
            class="canvas-zoom-btn"
            aria-label="缩小地图"
            onClick={() => nudgeZoom(0.77)}
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            class="canvas-zoom-btn"
            aria-label="复位西欧全图"
            onClick={() => resetMapZoom(true)}
          >
            <RotateCcw size={13} />
          </button>
        </div>

        {/* 右下角：国家地理风「第 12 站 · 1882 阿尔及尔疗养」北非地中海插图框（Inset Map） */}
        {algiersPlace && (
          <button
            type="button"
            class={`algiers-inset-box${isAlgiersActive ? ' active' : ''}`}
            data-entity-id={ALGIERS_PLACE_ID}
            aria-label="第 12 站：1882 阿尔及尔疗养（北非插图框）"
            onClick={() => {
              atlasStore.setCursorYear(1882);
              atlasStore.openDossier({ kind: 'place', id: ALGIERS_PLACE_ID });
            }}
          >
            <div class="algiers-inset-head">
              <span>
                <Compass size={10} style={{ verticalAlign: '-1px', marginRight: '4px' }} />
                插图 · ⑫ 1882 阿尔及尔
              </span>
              <span>36.8°N</span>
            </div>

            <svg
              viewBox={`0 0 ${INSET_W} ${INSET_H}`}
              width="100%"
              height="112"
              style={{ display: 'block', background: '#142638' }}
            >
              {/* 北非与西地中海轮廓 */}
              {activeBorders &&
                activeBorders.features.map((f, idx) => {
                  const d = algiersPathGen(f as GeoPermissibleObjects);
                  if (!d) return null;
                  return (
                    <path
                      key={`ins-${idx}`}
                      d={d}
                      fill="#efe7d5"
                      stroke="#7a6852"
                      stroke-width="0.8"
                    />
                  );
                })}
              {/* 北非海岸线底衬 */}
              <path
                d={`M 0 ${INSET_H - 36} Q ${INSET_W * 0.32} ${INSET_H - 52} ${INSET_W * 0.54} ${INSET_H - 46} T ${INSET_W} ${INSET_H - 32} L ${INSET_W} ${INSET_H} L 0 ${INSET_H} Z`}
                fill="#efe7d5"
                fill-opacity="0.94"
                stroke="#7a6852"
                stroke-width="0.95"
              />
              {/* 跨越地中海的朱砂虚线疗养航迹 */}
              {algiersInsetPoint && (
                <path
                  d={`M ${INSET_W * 0.56} 6 Q ${INSET_W * 0.52} 34 ${algiersInsetPoint[0]} ${Math.min(INSET_H - 36, Math.max(46, algiersInsetPoint[1]))}`}
                  fill="none"
                  stroke="#e14b56"
                  stroke-width="1.6"
                  stroke-dasharray="4 3"
                />
              )}
              <text
                x={INSET_W * 0.56}
                y="38"
                text-anchor="middle"
                font-family="var(--font-display)"
                font-style="italic"
                font-size="10"
                fill="#eed7a4"
                fill-opacity="0.94"
                stroke="#142638"
                stroke-width="2.6"
                stroke-linejoin="round"
                paint-order="stroke"
                letter-spacing="0.08em"
              >
                Mediterranean · 地中海
              </text>
              {algiersInsetPoint && (
                <g
                  transform={`translate(${algiersInsetPoint[0]}, ${Math.min(INSET_H - 36, Math.max(46, algiersInsetPoint[1]))})`}
                >
                  <circle r="12" fill="rgba(212, 66, 78, 0.28)" />
                  <circle r="5.5" fill="#c42f3b" stroke="#fbf7ee" stroke-width="1.7" />
                  <rect
                    x="10"
                    y="-9"
                    width="72"
                    height="18"
                    rx="3"
                    fill="#fcf9f2"
                    fill-opacity="0.94"
                    stroke="rgba(181, 43, 50, 0.4)"
                    stroke-width="0.8"
                  />
                  <text
                    x="15"
                    y="4"
                    font-family="var(--font-serif)"
                    font-size="11"
                    font-weight="700"
                    fill="#9e1f26"
                  >
                    ⑫ 阿尔及尔
                  </text>
                </g>
              )}
              <text
                x="8"
                y={INSET_H - 8}
                font-family="var(--font-ui)"
                font-size="9.5"
                fill="#4c3e2f"
              >
                一生唯一踏出欧洲 · 点击查阅档案
              </text>
            </svg>
          </button>
        )}

        {/* 「▶ 生平导览」13 站底部叙事导览卡（暗金磨砂玻璃，避开缩放框与插图框） */}
        {tourActive && activeStop && (
          <div
            class="tour-caption-bar"
            role="region"
            aria-label="生平导览解说"
            style={{ right: '264px', left: '156px' }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#e8c98a',
                }}
              >
                生平导览 {activeStop.order} / {dataset.itinerary.length} · {activeStop.period_label}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  class="dossier-back-btn"
                  disabled={activeStopIndex === 0}
                  onClick={() => atlasStore.setTourState(true, Math.max(0, activeStopIndex - 1))}
                >
                  <ChevronLeft size={12} />
                  上一站
                </button>
                <button
                  type="button"
                  class="dossier-back-btn"
                  disabled={activeStopIndex >= dataset.itinerary.length - 1}
                  onClick={() =>
                    atlasStore.setTourState(
                      true,
                      Math.min(dataset.itinerary.length - 1, activeStopIndex + 1),
                    )
                  }
                >
                  下一站
                  <ChevronRight size={12} />
                </button>
                <button
                  type="button"
                  class="dossier-close-btn"
                  aria-label="关闭生平导览"
                  style={{ color: '#e6d8bd', borderColor: 'rgba(201,169,110,0.35)' }}
                  onClick={() => atlasStore.setTourState(false)}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '18px',
                fontWeight: 700,
                color: '#faf4e8',
                marginTop: '5px',
              }}
            >
              {activeStop.title_zh}
            </div>
            <p
              style={{
                margin: '5px 0 0',
                fontSize: '13px',
                lineHeight: 1.65,
                color: '#c8d0dc',
              }}
            >
              {activeStop.narrative}
            </p>
          </div>
        )}

        {/* 悬浮 Tooltip */}
        {tooltip && (
          <div class="canvas-tooltip" style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}>
            <div class="canvas-tooltip-kicker">{tooltip.kicker}</div>
            <div class="canvas-tooltip-title">{tooltip.title}</div>
            <div class="canvas-tooltip-sub">{tooltip.sub}</div>
          </div>
        )}
      </div>
    </section>
  );
}
