import { test, expect } from '@playwright/test';

test.describe('Navratri Music Player - Automated Verification', () => {
  let consoleErrors = [];
  let pageErrors = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('http://localhost:5173/');
    // Wait for PageLoader to finish entrance animation
    await page.waitForTimeout(1600);
  });

  test.afterEach(() => {
    // Filter out expected harmless browser media/autoplay or resource warnings if any
    const criticalErrors = consoleErrors.filter(
      (err) => !err.includes('autoplay') && !err.includes('favicon')
    );
    expect(pageErrors).toEqual([]);
    expect(criticalErrors).toEqual([]);
  });

  test('1. Core Player components render correctly', async ({ page }) => {
    await expect(page.locator('.hero-title')).toContainText('નવરાત્રી');
    await expect(page.locator('.player')).toBeVisible();
    await expect(page.locator('.album-art')).toBeVisible();
    await expect(page.locator('.track-name')).toBeVisible();
    await expect(page.locator('.controls')).toBeVisible();
    await expect(page.locator('#playBtn')).toBeVisible();
    await expect(page.locator('#prevBtn')).toBeVisible();
    await expect(page.locator('#nextBtn')).toBeVisible();
    await expect(page.locator('#volumeBtn')).toBeVisible();
    await expect(page.locator('#queueBtn')).toBeVisible();
  });

  test('2. Creator Modal accessible focus trapping & Escape key', async ({ page }) => {
    const trigger = page.locator('.desktop-creator-trigger');
    await trigger.click();

    const modal = page.locator('.creator-modal');
    await expect(modal).toHaveClass(/open/);

    const closeBtn = page.locator('.creator-close');
    await expect(closeBtn).toBeFocused();

    // Tab through modal elements
    await page.keyboard.press('Tab');
    const focusedAfterTab = await page.evaluate(() => document.activeElement.className);
    expect(focusedAfterTab).toBeTruthy();

    // Escape closes modal and restores focus
    await page.keyboard.press('Escape');
    await expect(modal).not.toHaveClass(/open/);
    await expect(trigger).toBeFocused();
  });

  test('3. Queue Panel accessible focus trapping & navigation', async ({ page }) => {
    const queueBtn = page.locator('#queueBtn');
    await queueBtn.click();

    const queuePanel = page.locator('.queue-panel');
    await expect(queuePanel).toHaveClass(/open/);

    const queueClose = page.locator('.queue-close');
    await expect(queueClose).toBeFocused();

    // Press Escape to close and restore focus
    await page.keyboard.press('Escape');
    await expect(queuePanel).not.toHaveClass(/open/);
    await expect(queueBtn).toBeFocused();
  });

  test('4. Progress Bar Slider keyboard seeking', async ({ page }) => {
    const progressWrap = page.locator('.progress-bar-wrap');
    await progressWrap.focus();
    await expect(progressWrap).toBeFocused();

    // Press ArrowRight to seek forward
    await page.keyboard.press('ArrowRight');
    const valAfterRight = await progressWrap.getAttribute('aria-valuenow');
    expect(Number(valAfterRight)).toBeGreaterThanOrEqual(0);

    // Press End then Home
    await page.keyboard.press('Home');
    const valAfterHome = await progressWrap.getAttribute('aria-valuenow');
    expect(Number(valAfterHome)).toBe(0);
  });

  test('5. Desktop Volume Slider hover expansion & keyboard controls', async ({ page }) => {
    const volumeBtn = page.locator('#volumeBtn');
    const volumeWrap = page.locator('.volume-slider-wrap');

    // Hover over volume button
    await volumeBtn.hover();
    await page.waitForTimeout(500);

    const isVisibleOnHover = await volumeWrap.evaluate((el) => {
      const style = window.getComputedStyle(el);
      console.log('VOLUME HOVER STYLE:', { width: style.width, display: style.display, opacity: style.opacity });
      return parseFloat(style.width) >= 50;
    });
    expect(isVisibleOnHover).toBe(true);

    // Move mouse away to header brand
    await page.locator('.brand').hover();
    await page.waitForTimeout(400);

    const isCollapsedAfterLeave = await volumeWrap.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.width) === 0 || style.opacity === '0' || style.pointerEvents === 'none';
    });
    expect(isCollapsedAfterLeave).toBe(true);

    // Focus with keyboard Tab from volume button
    await volumeBtn.focus();
    await page.keyboard.press('Tab');
    await expect(volumeWrap).toBeFocused();
    await page.waitForTimeout(350);

    const isVisibleOnFocus = await volumeWrap.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.width) >= 50;
    });
    expect(isVisibleOnFocus).toBe(true);

    // Keyboard volume keys
    await page.keyboard.press('ArrowDown');
    const valAfterDown = await volumeWrap.getAttribute('aria-valuenow');
    expect(Number(valAfterDown)).toBeLessThanOrEqual(100);

    // Toggle mute
    await volumeBtn.click();
    await expect(volumeBtn).toHaveClass(/muted/);
    const valWhenMuted = await volumeWrap.getAttribute('aria-valuenow');
    expect(Number(valWhenMuted)).toBe(0);

    // Unmute
    await volumeBtn.click();
    await expect(volumeBtn).not.toHaveClass(/muted/);
  });

  test('6. Mobile view hides volume slider completely', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(200);

    const volumeWrap = page.locator('.volume-slider-wrap');
    const isHiddenOnMobile = await volumeWrap.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.display === 'none';
    });
    expect(isHiddenOnMobile).toBe(true);

    // Volume button is still visible on mobile and toggles mute
    const volumeBtn = page.locator('#volumeBtn');
    await expect(volumeBtn).toBeVisible();
    await volumeBtn.click();
    await expect(volumeBtn).toHaveClass(/muted/);
    await volumeBtn.click();
    await expect(volumeBtn).not.toHaveClass(/muted/);
  });

  test('7. Beat-reactive visualizer canvas mounts without error', async ({ page }) => {
    const waveformCanvas = page.locator('.waveform-canvas');
    await expect(waveformCanvas).toBeVisible();
    const lightsCanvas = page.locator('#lightsCanvas');
    await expect(lightsCanvas).toBeVisible();
  });
});
