// Marx Atlas v2 · CShapes 历史欧洲国界 TopoJSON 解码与年代切片
// 资产：public/geo/cshapes-europe-1815-1925.topo.json (312.7 KB，较原 4.47 MB 减少 93%)
// 来源：ETH Zurich CShapes 2.0 & Atlas of Western European States (CC BY-NC-SA 4.0) · 见 docs/CITATIONS.md

import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';

const TOPO_URL = `${import.meta.env.BASE_URL}geo/cshapes-europe-1815-1925.topo.json`;

let _cache: GeoJSON.FeatureCollection | null = null;

/**
 * 加载并解码历史欧洲国界（312KB CShapes 1815–1925 TopoJSON）
 */
export async function loadBorders(): Promise<GeoJSON.FeatureCollection> {
  if (_cache) return _cache;

  const resp = await fetch(TOPO_URL);
  if (!resp.ok) {
    throw new Error(`[historical-borders] fetch fail: ${resp.status} ${resp.statusText}`);
  }

  const json = (await resp.json()) as
    | GeoJSON.FeatureCollection
    | Topology<{ states: GeometryCollection }>;

  if (json.type === 'Topology' && 'objects' in json && json.objects.states) {
    _cache = feature(json, json.objects.states) as unknown as GeoJSON.FeatureCollection;
  } else {
    _cache = json as GeoJSON.FeatureCollection;
  }
  return _cache;
}

/**
 * 给定 year 过滤覆盖该年的 features（From ≤ year < To）
 * From === To 视为 sentinel（永不匹配）
 */
export function filterBordersAtYear(
  geojson: GeoJSON.FeatureCollection,
  year: number,
): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: geojson.features.filter((f) => {
      const from = f.properties?.['From'] as number | undefined;
      const to = f.properties?.['To'] as number | undefined;
      if (typeof from !== 'number' || typeof to !== 'number') return false;
      if (from === to) return false;
      return from <= year && year < to;
    }),
  };
}

/** 测试用：重置 cache */
export function _resetCache(): void {
  _cache = null;
}
