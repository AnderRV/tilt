// T-014 exploratory playtest. Not a *.spec.ts: run with
//   npx playwright test --config e2e/playtest.config.ts
import { appendFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { equals, tilt, type Direction } from '../src/engine/board';
import { puzzleForDate } from '../src/engine/daily';

const OUT = 'runs/T-014';
const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const LOG: string[] = [];
const note = (s: string): void => {
  LOG.push(s);
  console.log('QA:', s);
};

function solution(date: string): Direction[] {
  const p = puzzleForDate(date);
  let b = p.start;
  const out: Direction[] = [];
  for (const d of p.scramble) {
    b = tilt(b, d);
    out.push(d);
    if (equals(b, p.target)) break;
  }
  return out;
}
const at = (page: Page, day: string) => page.clock.setFixedTime(new Date(`${day}T12:00:00Z`));
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
const state = (page: Page) =>
  page.evaluate(() => ({
    label: document.getElementById('puzzle-no')?.textContent,
    moves: document.getElementById('moves')?.textContent,
    status: document.getElementById('status')?.textContent,
    winHidden: (document.getElementById('win') as HTMLElement).hidden,
    stats: ['stat-played', 'stat-par', 'stat-streak'].map((i) => document.getElementById(i)?.textContent),
    scrollW: document.documentElement.scrollWidth,
    vw: innerWidth,
    boardBox: document.getElementById('board')?.getBoundingClientRect().toJSON(),
    viewportH: innerHeight,
  }));

for (const vp of [{ n: 'desktop', w: 1280, h: 800 }, { n: 'mobile', w: 375, h: 812 }]) {
  test.describe(vp.n, () => {
    test.use({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.n === 'mobile' });

    test('first visit, wrong move, recovery, win, share, reload', async ({ page, context }) => {
      const day = '2026-11-10';
      await at(page, day);
      await page.goto('/');
      await shot(page, `${vp.n}-01-first-visit`);
      note(`${vp.n} first visit: ${JSON.stringify(await state(page))}`);
      const sol = solution(day);
      note(`${vp.n} solution length ${sol.length} par ${puzzleForDate(day).par}`);
      // wrong move: opposite of first move, then undo
      const wrong: Direction = ({ up: 'down', down: 'up', left: 'right', right: 'left' } as const)[sol[0]];
      await page.keyboard.press(KEYS[wrong]);
      await page.keyboard.press(KEYS[wrong]);
      await shot(page, `${vp.n}-02-wrong-move`);
      await page.locator('#undo').click();
      await page.locator('#restart').click();
      note(`${vp.n} after undo+restart: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-03-recovered`);
      for (const d of sol) await page.keyboard.press(KEYS[d]);
      await page.waitForTimeout(400);
      await shot(page, `${vp.n}-04-win`);
      note(`${vp.n} win: ${JSON.stringify(await state(page))}`);
      const winVisible = await page.locator('#win').isVisible();
      const winInView = await page.locator('#win').evaluate((e) => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      });
      note(`${vp.n} win panel visible=${winVisible} inViewportWithoutScroll=${winInView}`);
      // keep tilting after win
      await page.keyboard.press('ArrowUp');
      note(`${vp.n} tilt after win: ${JSON.stringify(await state(page))}`);
      // share without clipboard permission
      await page.locator('#share').click();
      await page.waitForTimeout(200);
      note(`${vp.n} share (no permission): #share-msg text=${JSON.stringify(await page.locator('#share-msg').textContent())}`);
      await shot(page, `${vp.n}-05-share-fallback`);
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.locator('#share').click();
      await page.waitForTimeout(200);
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => `ERR ${e}`);
      note(`${vp.n} share (permission): msg="${await page.locator('#share-msg').textContent()}" clip=${JSON.stringify(clip)}`);
      // undo after win
      await page.keyboard.press('z');
      note(`${vp.n} undo after win: ${JSON.stringify(await state(page))}`);
      await page.keyboard.press(KEYS[sol[sol.length - 1]]);
      note(`${vp.n} rewin: ${JSON.stringify(await state(page))}`);
      // reload
      await page.reload();
      await shot(page, `${vp.n}-06-after-reload`);
      note(`${vp.n} after reload: ${JSON.stringify(await state(page))} storage=${await page.evaluate(() => JSON.stringify(localStorage))}`);
    });

    test('touch swipes', async ({ page }) => {
      test.skip(vp.n !== 'mobile');
      const day = '2026-11-10';
      await at(page, day);
      await page.goto('/');
      const box = (await page.locator('#board').boundingBox())!;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      const cdp = await page.context().newCDPSession(page);
      const swipe = async (dx: number, dy: number) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
        for (let i = 1; i <= 5; i++)
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx + (dx * i) / 5, y: cy + (dy * i) / 5 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      };
      const sol = solution(day);
      const vec = { up: [0, -80], down: [0, 80], left: [-80, 0], right: [80, 0] } as const;
      for (const d of sol) await swipe(vec[d][0], vec[d][1]);
      await page.waitForTimeout(400);
      note(`touch solve: ${JSON.stringify(await state(page))}`);
      await shot(page, 'mobile-07-touch-solve');
      // tiny tap should not move
      await page.locator('#restart').tap().catch(() => {});
      await page.locator('#board').tap();
      note(`touch tap on board after restart: ${JSON.stringify(await state(page))}`);
    });

    test('another day, keyboard only, pre/post launch', async ({ page }) => {
      await at(page, '2026-11-10');
      await page.goto('/');
      // keyboard only: Tab through controls
      const order: string[] = [];
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        order.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName || ''));
      }
      note(`${vp.n} tab order: ${order.join(' > ')}`);
      // arrow while focus on prev-day button
      await page.locator('#prev-day').focus();
      await page.keyboard.press('ArrowLeft');
      note(`${vp.n} arrow with button focused: moves=${(await state(page)).moves}`);
      await page.keyboard.press('Enter');
      note(`${vp.n} Enter on prev-day after a tilt: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-08-previous-day`);
      await page.locator('#board').focus();
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowUp');
      note(`${vp.n} keyboard: after 2 arrows: moves=${(await state(page)).moves}`);
      await page.keyboard.press('Backspace');
      note(`${vp.n} keyboard: after Backspace: moves=${(await state(page)).moves}`);
      await page.keyboard.press('z');
      note(`${vp.n} keyboard: after z: moves=${(await state(page)).moves}`);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('r');
      note(`${vp.n} keyboard: after ArrowRight then r: moves=${(await state(page)).moves}`);
      await page.keyboard.press('Shift+Tab');
      note(`${vp.n} keyboard: focused after Shift+Tab: ${await page.evaluate(() => document.activeElement?.id)}`);
      await shot(page, `${vp.n}-08b-keyboard-focus`);
      await page.locator('#board').focus();
      const prev = solution('2026-11-09');
      await page.locator('#board').focus();
      for (const d of prev) await page.keyboard.press(KEYS[d]);
      await page.waitForTimeout(400);
      note(`${vp.n} practice win: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-09-practice-win`);
      // pre-launch
      await at(page, '2026-11-10');
      await page.goto('/');
      note(`${vp.n} pre-launch today: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-10-pre-launch`);
      await page.goto('/?date=2026-11-01');
      note(`${vp.n} pre-launch ?date=launch (future): ${JSON.stringify(await state(page))}`);
      await page.goto('/?date=2025-01-01');
      note(`${vp.n} far past: ${JSON.stringify(await state(page))}`);
      await page.goto('/?date=garbage');
      note(`${vp.n} bad date: ${JSON.stringify(await state(page))}`);
      // post-launch: launch day prev
      await at(page, '2026-11-01');
      await page.goto('/');
      await page.locator('#prev-day').click();
      note(`${vp.n} launch day, prev: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-11-launch-prev`);
      await at(page, '2027-06-01');
      await page.goto('/');
      note(`${vp.n} post-launch 2027-06-01: ${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-12-post-launch`);
    });

    test('animations during a tilt, with and without reduced motion', async ({ page }) => {
      for (const rm of ['no-preference', 'reduce'] as const) {
        await page.emulateMedia({ reducedMotion: rm });
        await at(page, '2026-11-10');
        await page.goto('/');
        await page.keyboard.press(KEYS[solution('2026-11-10')[0]]);
        const anims = await page.evaluate(() =>
          document.getAnimations().map((a) => (a as CSSAnimation).animationName || (a as CSSTransition).transitionProperty),
        );
        note(`${vp.n} tilt animations reducedMotion=${rm}: count=${anims.length} ${JSON.stringify(anims.slice(0, 5))}`);
      }
    });

    test('reduced motion and streak', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const day of ['2026-11-10', '2026-11-11']) {
        await at(page, day);
        await page.goto('/');
        for (const d of solution(day)) await page.keyboard.press(KEYS[d]);
      }
      const anims = await page.evaluate(() => document.getAnimations().map((a) => (a as CSSAnimation).animationName));
      note(`${vp.n} reduced motion: animations=${JSON.stringify(anims)} state=${JSON.stringify(await state(page))}`);
      await shot(page, `${vp.n}-13-reduced-motion-streak`);
      expect(true).toBe(true);
    });
  });
}

test.afterAll(() => {

  appendFileSync(`${OUT}/playtest-log.txt`, LOG.join('\n') + '\n');
});
