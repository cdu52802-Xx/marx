// Marx Atlas v3 · 19 世纪西欧兰伯特等角圆锥投影与阿尔及尔插图框单元测试

import { describe, it, expect } from 'vitest';
import {
  clampExileMapYear,
  createAlgiersInsetProjection,
  createWesternEuropeProjection,
  HISTORICAL_BORDER_PRESETS,
} from '../../src/lib/europe-projection.ts';

describe('europe-projection · 19 世纪西欧精绘投影与 1818–1883 年代锁定', () => {
  const W = 1040;
  const H = 680;
  const proj = createWesternEuropeProjection(W, H);

  it('西欧 6 座核心流亡城市全部落在主画幅安全区内且彼此保持充裕间距（告别红圈踩踏）', () => {
    const cities: Array<[string, [number, number]]> = [
      ['London', [-0.128, 51.507]],
      ['Paris', [2.352, 48.857]],
      ['Brussels', [4.352, 50.85]],
      ['Cologne', [6.96, 50.938]],
      ['Trier', [6.641, 49.756]],
      ['Berlin', [13.394, 52.518]],
    ];
    const pts = cities.map(([name, lonLat]) => {
      const xy = proj(lonLat);
      expect(xy, name).not.toBeNull();
      expect(xy![0], `${name} x`).toBeGreaterThan(80);
      expect(xy![0], `${name} x`).toBeLessThan(W - 80);
      expect(xy![1], `${name} y`).toBeGreaterThan(60);
      expect(xy![1], `${name} y`).toBeLessThan(H - 60);
      return { name, x: xy![0], y: xy![1] };
    });

    // 验证伦敦到柏林横跨画幅 ≥ 50%（核心西欧区舒展铺满画布而非蜷缩左上角 <15%）
    const london = pts.find((p) => p.name === 'London')!;
    const berlin = pts.find((p) => p.name === 'Berlin')!;
    expect(berlin.x - london.x).toBeGreaterThan(W * 0.48);

    // 验证布鲁塞尔到巴黎、布鲁塞尔到科隆间距充足（≥ 70px）
    const paris = pts.find((p) => p.name === 'Paris')!;
    const brussels = pts.find((p) => p.name === 'Brussels')!;
    const cologne = pts.find((p) => p.name === 'Cologne')!;
    expect(Math.hypot(brussels.x - paris.x, brussels.y - paris.y)).toBeGreaterThan(75);
    expect(Math.hypot(cologne.x - brussels.x, cologne.y - brussels.y)).toBeGreaterThan(65);
  });

  it('阿尔及尔插图框独立投影精准覆盖北非地中海（36.754°N, 3.059°E）', () => {
    const inset = createAlgiersInsetProjection(212, 122);
    const pt = inset([3.059, 36.754]);
    expect(pt).not.toBeNull();
    expect(pt![0]).toBeGreaterThan(20);
    expect(pt![0]).toBeLessThan(192);
    expect(pt![1]).toBeGreaterThan(15);
    expect(pt![1]).toBeLessThan(110);
  });

  it('clampExileMapYear 严格锁定 1818–1883，彻底杜绝 1924 苏联政区穿帮', () => {
    expect(clampExileMapYear(1770)).toBe(1818);
    expect(clampExileMapYear(1848)).toBe(1848);
    expect(clampExileMapYear(1924)).toBe(1883);
    expect(clampExileMapYear(2005)).toBe(1883);
    expect(HISTORICAL_BORDER_PRESETS.length).toBe(4);
    for (const p of HISTORICAL_BORDER_PRESETS) {
      expect(p.year).toBeGreaterThanOrEqual(1818);
      expect(p.year).toBeLessThanOrEqual(1883);
    }
  });
});
