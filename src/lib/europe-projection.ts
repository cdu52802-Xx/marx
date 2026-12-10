// Marx Atlas v3 · 19 世纪西欧—中欧专属兰伯特等角圆锥投影（d3.geoConicConformal）
// 彻底取代旧版 geoSatellite 全球球面投影：
//   - 西欧核心区（伦敦–曼彻斯特–巴黎–布鲁塞尔–海牙–特里尔–科隆–柏林–卡尔斯巴德）铺满 ~78% 黄金画幅
//   - 附带独立「1882 阿尔及尔疗养」北非地中海插图框专属投影（不再拉爆欧洲主图比例尺！）

import { geoConicConformal, geoMercator, type GeoProjection } from 'd3-geo';

/** 西欧—中欧黄金框定范围（东经 -3.8° ~ 15.2°，北纬 47.4° ~ 54.8°；精准贴合 14 座欧洲流亡城址与 1.53:1 黄金画幅，MultiPoint 彻底规避 d3-geo 球面绕向歧义） */
export const WESTERN_EUROPE_BOUNDS: GeoJSON.Feature<GeoJSON.MultiPoint> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'MultiPoint',
    coordinates: [
      [-3.8, 47.4],
      [5.7, 47.4],
      [15.2, 47.4],
      [15.2, 51.1],
      [15.2, 54.8],
      [5.7, 54.8],
      [-3.8, 54.8],
      [-3.8, 51.1],
    ],
  },
};

/** 1882 阿尔及尔疗养北非地中海插图框定范围（东经 -3.5° ~ 10.5°，北纬 33.0° ~ 40.5°） */
export const ALGIERS_INSET_BOUNDS: GeoJSON.Feature<GeoJSON.MultiPoint> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'MultiPoint',
    coordinates: [
      [-3.5, 33.0],
      [3.5, 33.0],
      [10.5, 33.0],
      [10.5, 40.5],
      [3.5, 40.5],
      [-3.5, 40.5],
    ],
  },
};

export const ALGIERS_PLACE_ID = 'place-algiers';

/**
 * 构建 19 世纪西欧—中欧兰伯特等角圆锥投影
 * 标准纬线 [46°, 53°]，中央经线 5.5°E（纵贯布鲁塞尔—莱茵兰—特里尔黄金中轴）
 */
export function createWesternEuropeProjection(width: number, height: number): GeoProjection {
  const padX = Math.max(36, Math.round(width * 0.06));
  const padY = Math.max(44, Math.round(height * 0.08));
  return geoConicConformal()
    .parallels([46, 53])
    .rotate([-5.5, 0])
    .fitExtent(
      [
        [padX, padY],
        [Math.max(padX + 100, width - padX), Math.max(padY + 100, height - padY)],
      ],
      WESTERN_EUROPE_BOUNDS,
    );
}

/**
 * 构建右下角「1882 阿尔及尔疗养」北非插图框投影
 */
export function createAlgiersInsetProjection(width: number, height: number): GeoProjection {
  return geoMercator().fitExtent(
    [
      [8, 8],
      [Math.max(40, width - 8), Math.max(40, height - 8)],
    ],
    ALGIERS_INSET_BOUNDS,
  );
}

/**
 * 19 世纪马克思生平四时代历史政区快捷锚点（严格锁定 1818–1883，绝不穿帮 1924 苏联）
 */
export const HISTORICAL_BORDER_PRESETS = [
  { year: 1818, label: '1818 维也纳体系', note: '普鲁士莱茵省 · 德意志邦联 · 法兰西波旁复辟' },
  { year: 1848, label: '1848 欧洲革命', note: '法兰西第二共和国 · 三月革命与《新莱茵报》' },
  { year: 1867, label: '1867 统一前夜', note: '北德意志邦联 · 法兰西第二帝国 · 《资本论》问世' },
  { year: 1875, label: '1875 德意志帝国', note: '德意志帝国与法兰西第三共和国确立' },
] as const;

export function clampExileMapYear(year: number): number {
  return Math.max(1818, Math.min(1883, Math.round(year)));
}
