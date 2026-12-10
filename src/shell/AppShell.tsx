// Marx Atlas v3.5 · 双调博物馆光影动线 CSS Grid 应用壳
// 暗展厅（思想星图 / 西欧流亡图 / 45° 海报）：黑曜石黄铜磨砂玻璃顶栏 + 编年光轨标尺
// 明书房（五大交锋剧场 / 典籍精读 / 全幅精读）：高洁骨白宣纸顶栏 + 100% 垂直阅读空间

import { BookOpen, Compass, GitBranch, Info, Search, Sparkles } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';
import { ConstellationView } from '../lenses/constellation/ConstellationView.tsx';
import { ChronicleAtlasView } from '../lenses/chronicle-atlas/ChronicleAtlasView.tsx';
import { DebatesView } from '../lenses/debates/DebatesView.tsx';
import { LibraryView } from '../lenses/library/LibraryView.tsx';
import { DossierDrawer } from './DossierDrawer.tsx';
import { FullReaderView } from './FullReaderView.tsx';
import { LearningPathStepper } from './LearningPathStepper.tsx';
import { EraTimeline } from './EraTimeline.tsx';
import { CommandSearch } from './CommandSearch.tsx';
import { AboutModal } from './AboutModal.tsx';
import type { LensId } from '../types/atlas.ts';

const LENS_TABS: Array<{ id: LensId; label: string; icon: typeof Sparkles }> = [
  { id: 'constellation', label: '思想星图', icon: Sparkles },
  { id: 'chronicle-atlas', label: '西欧流亡图', icon: Compass },
  { id: 'debates', label: '思想交锋', icon: GitBranch },
  { id: 'library', label: '典籍精读', icon: BookOpen },
];

export function AppShell() {
  const { loading, error, activeLens, debateViewMode, fullReaderTarget, activePathId } =
    useAtlasStore();

  // 上下文感知底部时间轴：仅在时空演化视图显示，剧场与精读库自动隐藏
  const showTimeline =
    !fullReaderTarget &&
    (activeLens === 'constellation' ||
      activeLens === 'chronicle-atlas' ||
      (activeLens === 'debates' && debateViewMode === 'poster'));

  // 博物馆双调光影动线：星图 / 西欧流亡图进沉浸暗金展厅；剧场 / 45° 典籍海报 / 典籍精读 / 全幅精读入明亮大英图书馆阅览室
  const isNocturne =
    !fullReaderTarget && (activeLens === 'constellation' || activeLens === 'chronicle-atlas');

  const shellClasses = [
    'atlas-shell',
    showTimeline ? '' : 'no-timeline',
    activePathId ? 'has-path-banner' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div class={shellClasses} data-theme={isNocturne ? 'nocturne' : 'gallery'}>
      {/* Row 1 · 顶部博物馆展厅报头与四大专题导航 */}
      <header class="atlas-masthead">
        <div class="masthead-brand">
          <span class="masthead-seal" aria-hidden="true">
            M
          </span>
          <div class="masthead-title-wrap">
            <h1 class="masthead-title">Marx Atlas · 马克思思想史</h1>
            <span class="masthead-subtitle">1818–1883 · MEGA² CRITICAL ARCHIVE</span>
          </div>
        </div>

        <nav class="lens-nav" role="tablist" aria-label="四大深度专题">
          {LENS_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              class="lens-tab"
              data-lens-tab={id}
              aria-selected={activeLens === id ? 'true' : 'false'}
              onClick={() => atlasStore.setActiveLens(id)}
            >
              <Icon size={14} strokeWidth={1.65} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div class="masthead-actions">
          <button
            type="button"
            class="search-trigger-btn"
            aria-label="打开全局跨语种搜索"
            onClick={() => atlasStore.setSearchOpen(true)}
          >
            <Search size={14} strokeWidth={1.7} />
            <span class="search-placeholder-text">搜索典籍、书信与原典…</span>
            <span class="search-kbd">Ctrl K</span>
          </button>

          <button
            type="button"
            class="icon-action-btn"
            aria-label="关于与学术考据说明"
            onClick={() => atlasStore.setAboutOpen(true)}
          >
            <Info size={15} strokeWidth={1.7} />
            <span>考据</span>
          </button>
        </div>
      </header>

      {/* Optional Row · 策展精读路线跨镜头步进横幅 */}
      {activePathId && <LearningPathStepper />}

      {/* Main Row · 激活专题舞台 + 预览抽屉 + 全幅精读覆层 */}
      <div class="atlas-workspace">
        {loading ? (
          <div class="atlas-loading-state">
            <div class="atlas-loading-ring" aria-hidden="true" />
            <span>正在载入 Marx Atlas 权威原典知识图谱（MEGA² / MIA / SEP）…</span>
          </div>
        ) : error ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-marx)',
              padding: '24px',
            }}
          >
            数据加载失败：{error}
          </div>
        ) : (
          <>
            {activeLens === 'constellation' && <ConstellationView />}
            {activeLens === 'chronicle-atlas' && <ChronicleAtlasView />}
            {activeLens === 'debates' && <DebatesView />}
            {activeLens === 'library' && <LibraryView />}
            <DossierDrawer />
            <FullReaderView />
          </>
        )}
      </div>

      {/* Context-Aware Row · 仅时空视图显示的博物馆编年黄铜光轨标尺 */}
      {showTimeline && <EraTimeline />}

      <CommandSearch />
      <AboutModal />
    </div>
  );
}
