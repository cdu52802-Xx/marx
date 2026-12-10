// Marx Atlas v3.5 · 五大思想交锋专属 19 世纪铜版蚀刻头图组件
// 第 1 场采用 Banana 3 定制铜版蚀刻原画（multiply 零白边融入骨白纸面）
// 第 2–5 场采用同语汇精密建筑铜版线刻 SVG（炭褐排线 + 威尼斯朱砂红分析几何矢量）

interface DebateEtchingPlateProps {
  debateId: string;
  title: string;
}

export function DebateEtchingPlate({ debateId, title }: DebateEtchingPlateProps) {
  if (debateId === 'debate-01-hegel-young-hegelians') {
    return (
      <figure class="debate-etching-frame" style={{ margin: 0 }}>
        <img
          src={`${import.meta.env.BASE_URL}assets/debate-01-hegel-etching.webp`}
          alt={`${title} · 19世纪铜版蚀刻插图`}
          class="debate-etching-img"
        />
      </figure>
    );
  }

  return (
    <figure class="debate-etching-frame" style={{ margin: 0 }}>
      <svg
        viewBox="0 0 420 220"
        role="img"
        aria-label={`${title} · 铜版蚀刻示意插图`}
        style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '220px' }}
      >
        <defs>
          <pattern
            id={`hatch-${debateId}`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="#3c342c"
              stroke-width="0.65"
              stroke-opacity="0.32"
            />
          </pattern>
          <marker
            id={`crimson-arr-${debateId}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#b52b32" />
          </marker>
        </defs>

        {/* 公共测绘底格微线 */}
        <g stroke="#8a7c68" stroke-opacity="0.22" stroke-width="0.7" fill="none">
          <line x1="20" y1="196" x2="400" y2="196" />
          <line x1="210" y1="18" x2="210" y2="206" stroke-dasharray="3 4" />
        </g>

        {debateId === 'debate-02-proudhon-utopians' && (
          <g>
            {/* 左：空想社会主义玻璃穹顶法郎吉建筑与古典天平 */}
            <path
              d="M 48 188 L 48 118 A 58 58 0 0 1 164 118 L 164 188 Z"
              fill={`url(#hatch-${debateId})`}
              stroke="#2e2822"
              stroke-width="1.35"
            />
            <path d="M 42 118 L 170 118" stroke="#2e2822" stroke-width="1.4" />
            <path
              d="M 106 60 L 106 188 M 74 68 L 74 188 M 138 68 L 138 188"
              stroke="#4a4036"
              stroke-width="0.8"
            />
            <ellipse
              cx="106"
              cy="96"
              rx="44"
              ry="12"
              fill="none"
              stroke="#4a4036"
              stroke-width="0.75"
            />
            {/* 蒲鲁东公平交换天平 */}
            <line x1="182" y1="188" x2="182" y2="122" stroke="#2e2822" stroke-width="1.6" />
            <line x1="152" y1="130" x2="212" y2="124" stroke="#2e2822" stroke-width="1.3" />
            <path
              d="M 152 130 L 144 152 L 160 152 Z M 212 124 L 204 146 L 220 146 Z"
              fill="none"
              stroke="#4a4036"
              stroke-width="0.9"
            />

            {/* 右：工业飞轮齿轮与《宣言》铅印页 */}
            <circle
              cx="308"
              cy="126"
              r="46"
              fill={`url(#hatch-${debateId})`}
              stroke="#2e2822"
              stroke-width="1.5"
            />
            <circle cx="308" cy="126" r="32" fill="#faf7f0" stroke="#2e2822" stroke-width="1.1" />
            <circle cx="308" cy="126" r="10" fill="#2e2822" />
            {[0, 45, 90, 135].map((deg) => (
              <line
                key={deg}
                x1={308 - Math.cos((deg * Math.PI) / 180) * 46}
                y1={126 - Math.sin((deg * Math.PI) / 180) * 46}
                x2={308 + Math.cos((deg * Math.PI) / 180) * 46}
                y2={126 + Math.sin((deg * Math.PI) / 180) * 46}
                stroke="#2e2822"
                stroke-width="1.2"
              />
            ))}
            <rect
              x="278"
              y="164"
              width="96"
              height="24"
              fill="#faf7f0"
              stroke="#2e2822"
              stroke-width="1.2"
            />
            <line x1="288" y1="173" x2="362" y2="173" stroke="#5a4f42" stroke-width="0.9" />
            <line x1="288" y1="180" x2="348" y2="180" stroke="#5a4f42" stroke-width="0.9" />

            {/* 朱砂红批判跃迁弧线 */}
            <path
              d="M 118 54 Q 214 14 298 70"
              fill="none"
              stroke="#b52b32"
              stroke-width="1.6"
              marker-end={`url(#crimson-arr-${debateId})`}
            />
            <circle cx="118" cy="54" r="3.2" fill="#b52b32" />
            <path
              d="M 184 156 Q 238 140 260 132"
              fill="none"
              stroke="#b52b32"
              stroke-width="1.15"
              stroke-dasharray="3 3"
            />
          </g>
        )}

        {debateId === 'debate-03-classical-political-economy' && (
          <g>
            {/* 背景：大英博物馆圆顶阅览室肋拱 */}
            <path
              d="M 48 188 A 162 152 0 0 1 372 188"
              fill="none"
              stroke="#4a4036"
              stroke-width="1.1"
              stroke-opacity="0.6"
            />
            <path
              d="M 82 188 A 128 122 0 0 1 338 188"
              fill={`url(#hatch-${debateId})`}
              fill-opacity="0.45"
              stroke="#4a4036"
              stroke-width="0.9"
            />
            {[115, 162, 210, 258, 305].map((x) => (
              <line
                key={x}
                x1="210"
                y1="36"
                x2={x}
                y2="188"
                stroke="#5c5145"
                stroke-width="0.65"
                stroke-opacity="0.45"
              />
            ))}
            {/* 前景左：摊开的《资本论》手稿卷册 */}
            <path
              d="M 78 144 Q 124 134 166 146 L 166 190 Q 124 180 78 190 Z"
              fill="#faf7f0"
              stroke="#2e2822"
              stroke-width="1.35"
            />
            <path
              d="M 166 146 Q 208 134 254 144 L 254 190 Q 208 180 166 190 Z"
              fill="#f4eee0"
              stroke="#2e2822"
              stroke-width="1.35"
            />
            <line x1="92" y1="158" x2="152" y2="156" stroke="#4a4036" stroke-width="0.9" />
            <line x1="92" y1="168" x2="148" y2="166" stroke="#4a4036" stroke-width="0.9" />
            <line x1="180" y1="158" x2="240" y2="156" stroke="#4a4036" stroke-width="0.9" />
            <line x1="180" y1="168" x2="234" y2="166" stroke="#4a4036" stroke-width="0.9" />
            {/* 前景右：价值与剩余价值划分圆规 + 工业蒸汽飞轮 */}
            <circle cx="322" cy="138" r="36" fill="none" stroke="#2e2822" stroke-width="1.4" />
            <path
              d="M 322 102 A 36 36 0 0 1 356 150 L 322 138 Z"
              fill="rgba(181, 43, 50, 0.2)"
              stroke="#b52b32"
              stroke-width="1.4"
            />
            <line x1="286" y1="138" x2="358" y2="138" stroke="#2e2822" stroke-width="0.9" />
            <line x1="322" y1="102" x2="322" y2="174" stroke="#2e2822" stroke-width="0.9" />
            {/* 朱砂红分析几何线：揭示 v -> s 剩余价值增殖 */}
            <path
              d="M 166 144 Q 240 62 346 106"
              fill="none"
              stroke="#b52b32"
              stroke-width="1.65"
              marker-end={`url(#crimson-arr-${debateId})`}
            />
            <circle cx="166" cy="144" r="3.4" fill="#b52b32" />
          </g>
        )}

        {debateId === 'debate-04-first-international-germany' && (
          <g>
            {/* 巴黎公社新古典拱门与大会讲台 */}
            <path
              d="M 60 192 L 60 72 L 184 72 L 184 192 L 154 192 L 154 128 A 32 32 0 0 0 90 128 L 90 192 Z"
              fill={`url(#hatch-${debateId})`}
              stroke="#2e2822"
              stroke-width="1.4"
            />
            <line x1="52" y1="72" x2="192" y2="72" stroke="#2e2822" stroke-width="2" />
            <line x1="60" y1="90" x2="184" y2="90" stroke="#4a4036" stroke-width="0.9" />
            {/* 国际工人协会经纬仪与纲领卷轴 */}
            <circle cx="308" cy="116" r="52" fill="none" stroke="#2e2822" stroke-width="1.35" />
            <ellipse
              cx="308"
              cy="116"
              rx="26"
              ry="52"
              fill="none"
              stroke="#4a4036"
              stroke-width="0.9"
            />
            <ellipse
              cx="308"
              cy="116"
              rx="52"
              ry="18"
              fill="none"
              stroke="#4a4036"
              stroke-width="0.9"
            />
            <line x1="256" y1="116" x2="360" y2="116" stroke="#2e2822" stroke-width="1" />
            <line x1="308" y1="64" x2="308" y2="168" stroke="#2e2822" stroke-width="1" />
            {/* 冲突与联合双朱砂向量 */}
            <path
              d="M 122 126 Q 214 54 294 82"
              fill="none"
              stroke="#b52b32"
              stroke-width="1.65"
              marker-end={`url(#crimson-arr-${debateId})`}
            />
            <path
              d="M 192 162 L 266 146"
              fill="none"
              stroke="#b52b32"
              stroke-width="1.2"
              stroke-dasharray="4 3"
              marker-end={`url(#crimson-arr-${debateId})`}
            />
            <circle cx="122" cy="126" r="3.4" fill="#b52b32" />
          </g>
        )}

        {debateId === 'debate-05-century-debates' && (
          <g>
            {/* 左：19 世纪典籍发出的光束 */}
            <rect
              x="44"
              y="92"
              width="54"
              height="72"
              fill={`url(#hatch-${debateId})`}
              stroke="#2e2822"
              stroke-width="1.4"
            />
            <line x1="54" y1="92" x2="54" y2="164" stroke="#2e2822" stroke-width="1.2" />
            {/* 中：光学三棱镜折射 */}
            <polygon
              points="182,58 134,166 230,166"
              fill="rgba(250, 247, 240, 0.85)"
              stroke="#2e2822"
              stroke-width="1.6"
            />
            <polygon
              points="182,76 150,154 214,154"
              fill={`url(#hatch-${debateId})`}
              fill-opacity="0.5"
            />
            {/* 入射主束 */}
            <line x1="98" y1="126" x2="162" y2="118" stroke="#b52b32" stroke-width="2" />
            {/* 折射为 20-21 世纪四条谱系光线 + 现代城市结构网格 */}
            <path
              d="M 202 104 L 368 58"
              stroke="#b52b32"
              stroke-width="1.5"
              marker-end={`url(#crimson-arr-${debateId})`}
            />
            <path d="M 208 116 L 374 102" stroke="#1e3a5f" stroke-width="1.4" />
            <path d="M 212 130 L 372 146" stroke="#2e6349" stroke-width="1.3" />
            <path
              d="M 218 144 L 360 182"
              stroke="#8c522d"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            {/* 右侧建筑空间网格 */}
            <g stroke="#4a4036" stroke-width="0.85" fill="none" stroke-opacity="0.65">
              <rect x="296" y="72" width="38" height="38" />
              <rect x="334" y="110" width="38" height="38" />
              <rect x="296" y="148" width="38" height="34" />
            </g>
          </g>
        )}
      </svg>
    </figure>
  );
}
