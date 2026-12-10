// Marx Atlas v3 · 学术方法论、原典考据统计、实网验链与第三方署名弹窗

import { ExternalLink, ShieldCheck, X } from 'lucide-preact';
import { atlasStore, useAtlasStore } from '../state/store.ts';

export function AboutModal() {
  const { aboutOpen, dataset } = useAtlasStore();
  if (!aboutOpen) return null;

  const counts = dataset?.meta.counts;

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="关于 Marx Atlas v3 与权威考据说明"
      onClick={(e) => {
        if (e.target === e.currentTarget) atlasStore.setAboutOpen(false);
      }}
    >
      <div class="command-palette" style={{ width: '700px' }}>
        <div class="dossier-header">
          <span class="dossier-kicker" style={{ color: 'var(--accent-marx)' }}>
            § 关于与考据 · Marx Atlas v3 Critical Edition
          </span>
          <button
            type="button"
            class="dossier-close-btn"
            aria-label="关闭关于弹窗"
            onClick={() => atlasStore.setAboutOpen(false)}
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <div class="dossier-body" style={{ padding: '22px 26px 30px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              paddingBottom: '16px',
              marginBottom: '14px',
              borderBottom: '1px solid var(--brass-hairline)',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10.5px',
                  letterSpacing: '0.12em',
                  color: 'var(--brass-antique)',
                  marginBottom: '4px',
                }}
              >
                ARCHIVAL COLOPHON · 1818–1883
              </div>
              <h2 class="dossier-title" style={{ fontSize: '25px', margin: 0 }}>
                Marx Atlas · 马克思思想史典籍与时空星图
              </h2>
            </div>
            <div
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '1.5px solid var(--brass-antique)',
                background: '#faf7f0',
                flexShrink: 0,
              }}
            >
              <img
                src={`${import.meta.env.BASE_URL}assets/marx-engraving-light.webp`}
                alt="卡尔·马克思铜版肖像"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  mixBlendMode: 'multiply',
                }}
              />
            </div>
          </div>
          <p class="dossier-paragraph" style={{ marginTop: '4px' }}>
            面向哲学、政治经济学与社会科学研究者及进阶读者，以<strong>四大深度专题</strong>
            （分层语义星图、19
            世纪西欧精绘流亡图、五大思想交锋剧场、典籍书信与概念精读库）呈现卡尔·马克思（1818–1883）的完整生平、原典文本与百年思想谱系。全站严格区分
            <strong>「原典直引（中译 + 德/英/法原文 + 精确卷页）」</strong>与
            <strong>「学者导读」</strong>。
          </p>

          {counts && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: '8px',
                margin: '16px 0',
                padding: '12px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--rule-hairline)',
              }}
            >
              {[
                ['策展人物', counts.persons],
                ['精读著作', counts.works],
                ['里程碑书信', counts.letters],
                ['核心概念', counts.concepts],
                ['原典直引', counts.primary_quotes_total],
                ['交锋对垒', counts.debate_exchanges],
                ['后来者旁注', counts.successor_notes],
                ['生平大事', counts.events],
              ].map(([label, val]) => (
                <div key={String(label)} style={{ textAlign: 'center', padding: '4px 0' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '18px',
                      fontWeight: 700,
                      color: 'var(--accent-marx)',
                    }}
                  >
                    {val}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--ink-secondary)' }}>{label}</div>
                </div>
              ))}
            </div>
          )}

          <div class="dossier-section-head">
            <ShieldCheck size={14} strokeWidth={1.6} />
            <span>八重反脏数据门禁 · 174 条实网 HTTP 验链 0 死链</span>
          </div>
          <ul class="dossier-bullet-list">
            <li>
              <strong>Tier 1 原典文献与版本考据</strong>：MEGA² / MEGAdigital（柏林-勃兰登堡科学院
              BBAW）、Marxists Internet Archive（MIA 英文
              MECW）与中文马克思主义文库（中央编译局《马恩全集/文集》体系）。严格区分「写作年份」与「首刊年份」，全库所有外部链接经自动化真实
              HTTP 探测清零 404 死链。
            </li>
            <li>
              <strong>Tier 2 同行评审学术百科</strong>：Stanford Encyclopedia of Philosophy（SEP
              斯坦福哲学百科）、Encyclopædia Britannica、特里尔马克思故居博物馆（FES）。
            </li>
            <li>
              <strong>Tier 3 19 世纪西欧历史国界（CC BY-NC-SA 4.0）</strong>：ETH Zurich CShapes
              2.0（Schvitz et al. 2022）与 <em>The Atlas of Western European States, 1816–2020</em>
              （Cederman et al. 2025），采用兰伯特等角圆锥投影（<code>d3.geoConicConformal</code>
              ）呈现 1818–1883 精准欧洲政区。
            </li>
          </ul>

          <div class="dossier-section-head">视觉与学术致谢</div>
          <p class="dossier-paragraph" style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
            45° 谱系海报视图致敬{' '}
            <a
              href="https://www.denizcemonduygu.com/philo/browse/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-marx)' }}
            >
              Deniz Cem Önduygu · History of Philosophy <ExternalLink size={11} />
            </a>
            ；叙事信息图与时空制图参考 The Pudding、Stanford{' '}
            <em>Mapping the Republic of Letters</em> 与 CShapes 开放历史地理项目。
          </p>
        </div>
      </div>
    </div>
  );
}
