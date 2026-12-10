// Marx Atlas v2 · 精简应用入口（告别 1,754 行单体 main.ts）

import './design/global.css';
import { render } from 'preact';
import { AppShell } from './shell/AppShell.tsx';
import { atlasStore } from './state/store.ts';
import type { AtlasDataset } from './types/atlas.ts';

const rootEl = document.getElementById('app');
if (!rootEl) {
  throw new Error('#app mount element missing');
}

render(<AppShell />, rootEl);

const ATLAS_DATA_URL = `${import.meta.env.BASE_URL}data/marx-atlas.json`;

fetch(ATLAS_DATA_URL)
  .then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status} ${r.statusText}`);
    return r.json() as Promise<AtlasDataset>;
  })
  .then((data) => {
    atlasStore.setDataset(data);
  })
  .catch((err: unknown) => {
    atlasStore.setError(err instanceof Error ? err.message : String(err));
  });
