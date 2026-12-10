// Marx Atlas v3 · Canonical 数据编译脚本
// 先执行 8 重反脏数据与原典直引门禁，通过后编译生成静态优化文件 public/data/marx-atlas.json

import fs from 'node:fs';
import path from 'node:path';
import { loadCanonicalFromDisk, validateAtlasData } from './validate-data.ts';
import type { AtlasDataset } from '../src/types/atlas.ts';

const root = process.cwd();
const raw = loadCanonicalFromDisk(root);
const res = validateAtlasData(raw);

if (!res.valid) {
  console.error(`❌ 构建中止：数据校验未通过（${res.errors.length} 项错误）`);
  res.errors.slice(0, 30).forEach((e) => console.error('  -', e));
  process.exit(1);
}

const dataset: AtlasDataset = {
  meta: {
    version: '3.0.0',
    generated_at: new Date().toISOString(),
    counts: {
      eras: res.stats.eras,
      places: res.stats.places,
      itinerary: res.stats.itinerary,
      persons: res.stats.persons,
      works: res.stats.works,
      letters: res.stats.letters,
      events: res.stats.events,
      concepts: res.stats.concepts,
      successor_notes: res.stats.successor_notes,
      claims: res.stats.claims,
      debates: res.stats.debates,
      debate_exchanges: res.stats.debate_exchanges,
      learning_paths: res.stats.learning_paths,
      relations: res.stats.relations,
      primary_quotes_total: res.stats.primary_quotes_total,
    },
  },
  ...raw,
};

const outDir = path.join(root, 'public', 'data');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'marx-atlas.json');
fs.writeFileSync(outFile, JSON.stringify(dataset), 'utf8');

const sizeKb = (fs.statSync(outFile).size / 1024).toFixed(1);
console.log(`✅ Built public/data/marx-atlas.json (${sizeKb} KB · v3.0.0)`);
console.table(dataset.meta.counts);
