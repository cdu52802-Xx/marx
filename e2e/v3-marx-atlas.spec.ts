// Marx Atlas v3 · 四大深度专题 + 上下文时间轴 + 阿尔及尔插图框 + 全幅精读 E2E 校验

import { test, expect } from '@playwright/test';

test.describe('Marx Atlas v3 · 四大专题与学术原典全链路验证', () => {
  test('专题 1「思想星图」：首屏 21 清晰星标 + 点击星团语义潜入 + 策展精读路线跨镜头联动', async ({
    page,
  }) => {
    await page.goto('/marx/');
    await expect(page.locator('h1.masthead-title')).toContainText('Marx Atlas');
    await expect(page.locator('[data-lens="constellation"]')).toBeVisible();
    await expect(page.locator('.atlas-timeline')).toBeVisible();

    // 首屏宏观星团仅 ~21 颗大字星标（彻底告别 97 点拥挤）
    const macroCount = await page.locator('g.const-node').count();
    expect(macroCount).toBe(21);

    // 点击星团进入语义潜入态
    await page.locator('g.const-node[data-entity-id="cluster-rhineland"]').click();
    await expect(
      page.locator('button.dossier-back-btn', { hasText: '返回 5 大时代总览' }),
    ).toBeVisible();

    // 返回宏观总览并点击「10 分钟读懂马克思一生」策展路线
    await page.locator('button.dossier-back-btn', { hasText: '返回 5 大时代总览' }).click();
    await page.locator('.const-path-card').first().click();
    await expect(page.locator('.path-stepper-bar')).toBeVisible();
    await expect(page.locator('[data-lens="chronicle-atlas"]')).toBeVisible();
  });

  test('专题 2「西欧流亡图」：兰伯特西欧精绘 + 阿尔及尔插图框 + 1818–1883 严禁苏联穿帮', async ({
    page,
  }) => {
    await page.goto('/marx/');
    await page.locator('[data-lens-tab="chronicle-atlas"]').click();
    await expect(page.locator('[data-lens="chronicle-atlas"]')).toBeVisible();
    await expect(page.locator('path.state-border').first()).toBeVisible({ timeout: 10_000 });

    // 验证绝不出现苏联标签
    const mapText = await page.locator('g.europe-state-labels').textContent();
    expect(mapText ?? '').not.toContain('苏联');

    // 点击右下角阿尔及尔独立插图框打开第 12 站档案
    await page.locator('.algiers-inset-box').click();
    await expect(page.locator('.dossier-drawer .dossier-title')).toContainText('阿尔及尔');
  });

  test('专题 3「思想交锋」：默认五大交锋剧场（隐藏底部时间轴）+ 切换 45° 谱系海报与图例折叠', async ({
    page,
  }) => {
    await page.goto('/marx/');
    await page.locator('[data-lens-tab="debates"]').click();
    await expect(page.locator('[data-debate-mode="theatre"]')).toBeVisible();
    await expect(page.locator('.atlas-timeline')).toHaveCount(0);
    await expect(page.locator('.confrontation-card').first()).toBeVisible();
    await expect(page.locator('.primary-quote-box').first()).toBeVisible();

    // 切换至 45° 谱系海报视图
    await page.locator('.debate-mode-btn', { hasText: '45° 谱系海报' }).click();
    await expect(page.locator('[data-debate-mode="poster"]')).toBeVisible();
    await expect(page.locator('g.debate-claim').first()).toBeVisible();
  });

  test('专题 4「典籍精读」：三联书架（23 著作 / 10 书信 / 14 概念）且无时间轴占位', async ({
    page,
  }) => {
    await page.goto('/marx/');
    await page.locator('[data-lens-tab="library"]').click();
    await expect(page.locator('[data-lens="library"]')).toBeVisible();
    await expect(page.locator('.atlas-timeline')).toHaveCount(0);

    // 切至关键书信书架验证 10 封核心书信
    await page.locator('[data-shelf-tab="letters"]').click();
    await expect(page.locator('.compendium-card')).toHaveCount(10);
    await expect(page.locator('.primary-quote-box')).toBeVisible();

    // 切至核心概念书架验证 14 概念与后来者旁注
    await page.locator('[data-shelf-tab="concepts"]').click();
    await expect(page.locator('.compendium-card')).toHaveCount(14);
    await expect(page.locator('.successor-feature-card').first()).toBeVisible();
  });
});
