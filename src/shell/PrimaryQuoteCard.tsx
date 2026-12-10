// Marx Atlas v3 · 权威原典直引卡片组件（严格与「学者导读」视觉隔离）
// 朱砂左竖线 + 原典徽标 + 权威中译 + 斜体德/英/法原文 + 等宽卷页与可核查外链

import { ExternalLink, Quote } from 'lucide-preact';
import type { PrimaryQuote } from '../types/atlas.ts';

const LANG_LABEL: Record<PrimaryQuote['orig_lang'], string> = {
  de: 'DE 德文原文',
  en: 'EN 英文原文',
  fr: 'FR 法文原文',
  grc: 'GRC 古希腊原文',
};

export function PrimaryQuoteCard({
  quote,
  compact = false,
  accentColor = 'var(--accent-marx)',
  label = '原典直引',
}: {
  quote: PrimaryQuote;
  compact?: boolean;
  accentColor?: string;
  label?: string;
}) {
  return (
    <figure
      class={`primary-quote-box${compact ? ' compact' : ''}`}
      style={{ borderLeftColor: accentColor }}
    >
      <div class="primary-quote-head">
        <span class="primary-quote-badge" style={{ background: accentColor }}>
          <Quote size={10} strokeWidth={2} />
          <span>{label}</span>
        </span>
        <span class="primary-quote-lang">{LANG_LABEL[quote.orig_lang]}</span>
      </div>

      <blockquote class="primary-quote-zh">“{quote.zh}”</blockquote>
      <p class="primary-quote-orig" lang={quote.orig_lang}>
        “{quote.orig}”
      </p>

      <figcaption class="primary-quote-foot">
        <span class="primary-quote-ref">{quote.source_ref}</span>
        <a
          class="primary-quote-link"
          href={quote.citation_url}
          target="_blank"
          rel="noopener noreferrer"
          title="核验原始文献出处"
        >
          <span>原典核验</span>
          <ExternalLink size={11} strokeWidth={1.6} />
        </a>
      </figcaption>
    </figure>
  );
}
