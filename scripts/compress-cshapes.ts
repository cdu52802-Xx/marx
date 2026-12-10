// Marx Atlas v2 · CShapes 历史欧洲国界 TopoJSON 裁剪压缩脚本
// 输入：public/geo/cshapes-europe.geojson (4.4 MB · ETH Zurich CShapes 2.0, CC BY-NC-SA 4.0)
// 输出：public/geo/cshapes-europe-1815-1925.topo.json (~350-550 KB · 节省 ~88%)
// 说明：保留 1815–1925 全部覆盖马克思生平与早期后世欧洲变迁的多边形，并保留 Name / From / To 属性

import fs from 'node:fs';
import path from 'node:path';
import { topology } from 'topojson-server';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { quantize } from 'topojson-client';

const YEAR_MIN = 1815;
const YEAR_MAX = 1925;

const root = process.cwd();
const inPath = path.join(root, 'public', 'geo', 'cshapes-europe.geojson');
const outPath = path.join(root, 'public', 'geo', 'cshapes-europe-1815-1925.topo.json');

const raw = JSON.parse(fs.readFileSync(inPath, 'utf8')) as GeoJSON.FeatureCollection;

const filteredFeatures = raw.features
  .filter((f) => {
    const props = (f.properties ?? {}) as { From?: number; To?: number; Name?: string };
    const from = props.From;
    const to = props.To;
    if (typeof from !== 'number' || typeof to !== 'number') return false;
    if (from === to) return false;
    // 与 [YEAR_MIN, YEAR_MAX] 有交集即保留
    return to > YEAR_MIN && from <= YEAR_MAX;
  })
  .map((f) => {
    const props = (f.properties ?? {}) as { From?: number; To?: number; Name?: string };
    return {
      type: 'Feature' as const,
      properties: {
        Name: props.Name ?? '',
        From: props.From!,
        To: props.To!,
      },
      geometry: f.geometry,
    };
  });

const slicedFc: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: filteredFeatures,
};

// 转为共享弧线 TopoJSON → 适度简化（保留 30% 最关键顶点，兼顾欧洲小邦轮廓与轻量体积）→ 1e4 量化
const rawTopo = topology({ states: slicedFc });
const pre = presimplify(rawTopo);
const minWeight = quantile(pre, 0.72);
const simplified = simplify(pre, minWeight);
const quantized = quantize(simplified, 1e4);

fs.writeFileSync(outPath, JSON.stringify(quantized), 'utf8');

const origKb = (fs.statSync(inPath).size / 1024).toFixed(1);
const outKb = (fs.statSync(outPath).size / 1024).toFixed(1);
const ratio = ((1 - fs.statSync(outPath).size / fs.statSync(inPath).size) * 100).toFixed(1);
console.log(
  `✅ CShapes compressed: ${raw.features.length} → ${filteredFeatures.length} features | ${origKb} KB → ${outKb} KB (-${ratio}%)`,
);
