// Quinn's browser rounds. Runs in the 'phone' (390x844) and 'desktop' (1280x800) projects.
// Every deal is stacked with ?shoe=local&stack=... (player, dealer up, player, dealer hole, then draws).
import { test, expect } from '@playwright/test';

const BANKROLL_KEY = 'blackjackism:v1';

/** Card images can't load in this sandbox (and are blocked here on purpose); the app draws faces. */
const isImageFailure = (msg) =>
  /Failed to load resource/.test(msg.text()) && /deckofcardsapi\.com\/static\/img\//.test(msg.location()?.url ?? '');

/**
 * Opens the table with a stacked local shoe. `bankroll` seeds storage once per tab
 * (sessionStorage guard), so reload tests see what the app saved, not the seed.
 */
async function open(page, { stack = [], bankroll, reducedMotion } = {}) {
  await page.route('https://deckofcardsapi.com/**', (route) => route.abort());
  if (reducedMotion) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(
    ({ key, bankroll }) => {
      if (sessionStorage.getItem('qa:seeded')) return;
      sessionStorage.setItem('qa:seeded', '1');
      localStorage.setItem('blackjackism:seenWelcome', 'true');
      if (bankroll !== undefined) localStorage.setItem(key, JSON.stringify({ bankroll }));
    },
    { key: BANKROLL_KEY, bankroll },
  );
  const qs = new URLSearchParams({ shoe: 'local' });
  if (stack.length) qs.set('stack', stack.join(','));
  await page.goto(`/?${qs}`);
  await expect(chip(page, 5)).toBeVisible();
}

const chip = (page, n) => page.getByRole('button', { name: `Add $${n} chip` });
const btn = (page, name) => page.getByRole('button', { name, exact: true });
const status = (page) => page.locator('.status-line');
const bankroll = (page) => page.getByTestId('bankroll').locator('.sr-only');
const live = (page) => page.locator('.sr-only[aria-live="polite"]');

async function bet10(page) {
  await chip(page, 5).click();
  await chip(page, 5).click();
  await expect(status(page)).toHaveText('Bet $10 · Deal when ready');
  await expect(bankroll(page)).toHaveText('Play-money balance $990');
}

async function deal(page) {
  await btn(page, 'Deal').click();
}

/** Waits until a player action is offered (the input lock has released). */
async function ready(page, name = 'Hit') {
  await expect(btn(page, name)).toBeEnabled();
}

async function noHorizontalScroll(page, where) {
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  expect(sw, `horizontal scroll ${where}: scrollWidth ${sw} > clientWidth ${cw}`).toBeLessThanOrEqual(cw);
}

// ------------------------------------------------------------------------------------------
test.describe('rounds', () => {
  test('bet, deal, hit, stand, result (win +$10)', async ({ page }) => {
    // P 10S 2D, D 10H 7C; hit 6S -> 18; dealer 17 stands
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    await expect(status(page)).toHaveText('Tap chips to place a bet');
    await bet10(page);
    await deal(page);
    await ready(page);
    await expect(status(page)).toHaveText('Your move: 12');
    await expect(page.getByRole('group', { name: "Dealer's hand, showing 10" })).toBeVisible();
    await btn(page, 'Hit').click();
    await expect(status(page)).toHaveText('Your move: 18');
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(status(page)).toHaveText('You win +$10');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,010');
    await expect(page.getByRole('group', { name: "Dealer's hand, 17" })).toBeVisible();
    await expect(btn(page, 'Rebet $10 & deal')).toBeVisible();
  });

  test('double (T09): 11 + 10 wins the doubled bet', async ({ page }) => {
    await open(page, { stack: ['5S', '10H', '6D', '8C', '10S', '5H'] });
    await bet10(page);
    await deal(page);
    await ready(page, 'Double');
    await btn(page, 'Double').click();
    await expect(status(page)).toHaveText('You win +$20');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,020');
    await expect(page.getByRole('group', { name: 'Your hand, 21' })).toBeVisible();
  });

  test('split (T11): two hands, net +$20', async ({ page }) => {
    await open(page, { stack: ['8S', '10H', '8D', '7C', '3S', 'KH', '7D', '5S'] });
    await bet10(page);
    await deal(page);
    await ready(page, 'Split');
    await btn(page, 'Split').click();
    await expect(status(page)).toHaveText('Hand 1 of 2: 11');
    await expect(bankroll(page)).toHaveText('Play-money balance $980');
    await ready(page);
    await btn(page, 'Hit').click();
    await expect(status(page)).toHaveText('Hand 1 of 2: 18');
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(status(page)).toHaveText('Hand 2 of 2: 18');
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(status(page)).toHaveText('2 hands · Net +$20');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,020');
  });

  test('out of chips, then reset to $1,000', async ({ page }) => {
    // seed $10, bet it all, bust
    await open(page, { stack: ['10S', '10H', '6D', '7C', '8S', '5H'], bankroll: 10 });
    await chip(page, 5).click();
    await chip(page, 5).click();
    await expect(chip(page, 5)).toHaveAttribute('aria-disabled', 'true'); // nothing left to bet
    await expect(status(page)).toHaveText('Bet $10 · Deal when ready');
    await expect(bankroll(page)).toHaveText('Play-money balance $0');
    await deal(page);
    await ready(page);
    await btn(page, 'Hit').click();
    const panel = page.getByRole('region', { name: 'Out of chips' });
    await expect(panel).toBeVisible();
    await expect(status(page)).toHaveText('Out of chips');
    await expect(live(page)).toHaveText('Bust. You lose $10. Bankroll $0. Out of chips. Reset to $1,000 is available.');
    await expect(btn(page, 'Reset to $1,000')).toBeFocused();
    await btn(page, 'Reset to $1,000').click();
    await expect(panel).toBeHidden();
    await expect(bankroll(page)).toHaveText('Play-money balance $1,000');
    await expect(status(page)).toHaveText('Fresh bankroll · $1,000. Tap chips to place a bet');
    await expect(chip(page, 500)).not.toHaveAttribute('aria-disabled', 'true');
    expect(await page.evaluate((k) => localStorage.getItem(k), BANKROLL_KEY)).toBe(JSON.stringify({ bankroll: 1000 }));
  });

  test('bankroll persists after a reload', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    await bet10(page);
    await deal(page);
    await ready(page);
    await btn(page, 'Hit').click();
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(bankroll(page)).toHaveText('Play-money balance $1,010');
    await page.reload();
    await expect(bankroll(page)).toHaveText('Play-money balance $1,010');
    await expect(status(page)).toHaveText('Welcome back · Bankroll $1,010');
  });

  // KNOWN ISSUE (reported by Ace): reloading mid-round refunds the bet.
  // Spec: docs/product/scope.md "Reloading must not refund or double a bet"; user-stories.md:88.
  test('known issue: reload mid-round must not refund the bet', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    await bet10(page);
    await deal(page);
    await ready(page);
    await expect(bankroll(page)).toHaveText('Play-money balance $990');
    await page.reload();
    await expect(chip(page, 5)).toBeVisible();
    await expect(bankroll(page)).toHaveText('Play-money balance $990');
  });

  // KNOWN ISSUE (reported by Ace): at 1280x800 the dock is below the fold.
  test('known issue: dock controls are inside the viewport without scrolling', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    const vh = page.viewportSize().height;
    const bottomOf = async (loc) => {
      const box = await loc.boundingBox();
      return box ? box.y + box.height : Infinity;
    };
    expect(await bottomOf(btn(page, 'Deal')), 'Deal button bottom vs viewport height').toBeLessThanOrEqual(vh);
    await bet10(page);
    await deal(page);
    await ready(page);
    expect(await bottomOf(btn(page, 'Stand')), 'Stand button bottom vs viewport height').toBeLessThanOrEqual(vh);
  });

  test('keyboard-only round: chips, Enter to deal, P split, D double after split, H, S', async ({ page }) => {
    // T22 stack: split 8s, stand h1 (17), double h2 (8D 3H + 9D = 20), dealer 6H 10C + KS busts. Net +$30
    // Round 2 (rebet with Enter): P 10S 2D vs 10H 7C, H draws 6S -> 18, S -> win +$10
    await open(page, { stack: ['8S', '6H', '8D', '10C', '9S', '3H', '9D', 'KS', '10S', '10H', '2D', '7C', '6S', '5H'] });
    await page.keyboard.press('1');
    await page.keyboard.press('1');
    await expect(status(page)).toHaveText('Bet $10 · Deal when ready');
    await page.keyboard.press('Enter');
    await ready(page, 'Split');
    await page.keyboard.press('p');
    await expect(status(page)).toHaveText('Hand 1 of 2: 17');
    await ready(page, 'Stand');
    await page.keyboard.press('s');
    await expect(status(page)).toHaveText('Hand 2 of 2: 11');
    await ready(page, 'Double');
    await page.keyboard.press('d');
    await expect(status(page)).toHaveText('2 hands · Net +$30');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,030');
    // Next round with keys only: Enter = rebet & deal; then H to hit and S to stand
    await page.keyboard.press('Enter');
    await ready(page);
    await expect(bankroll(page)).toHaveText('Play-money balance $1,020');
    await page.keyboard.press('h');
    await expect(status(page)).toHaveText('Your move: 18');
    await ready(page, 'Stand');
    await page.keyboard.press('s');
    await expect(status(page)).toHaveText('You win +$10');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,040');
  });

  test('keyboard-only round via Tab and Enter on focused controls', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    // Tab to the $5 chip, press it twice with Enter, Tab on to Deal
    for (let i = 0; i < 15; i += 1) {
      await page.keyboard.press('Tab');
      if (await chip(page, 5).evaluate((el) => el === document.activeElement)) break;
    }
    await expect(chip(page, 5)).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(status(page)).toHaveText('Bet $10 · Deal when ready');
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      if (await btn(page, 'Deal').evaluate((el) => el === document.activeElement)) break;
    }
    await expect(btn(page, 'Deal')).toBeFocused();
    await page.keyboard.press('Enter');
    await ready(page);
    await expect(btn(page, 'Hit')).toBeFocused(); // focus moves to the first useful action
    await page.keyboard.press('Enter'); // Hit -> 18
    await expect(status(page)).toHaveText('Your move: 18');
    await ready(page, 'Stand');
    await page.keyboard.press('s');
    await expect(status(page)).toHaveText('You win +$10');
  });

  test('no horizontal scroll: betting, 4-hand split, result', async ({ page }) => {
    // T17: re-split to 4 hands
    await open(page, { stack: ['8S', '10H', '8D', '6C', '8H', '2S', '8C', '3D', '8S', '4H', '7C', '5S'] });
    await noHorizontalScroll(page, 'betting');
    await bet10(page);
    await deal(page);
    await ready(page, 'Split');
    await noHorizontalScroll(page, 'player turn');
    for (let i = 0; i < 3; i += 1) {
      await ready(page, 'Split');
      await btn(page, 'Split').click();
    }
    await expect(status(page)).toHaveText('Hand 1 of 4: 16');
    await expect(btn(page, 'Split')).toBeDisabled(); // 4-hand cap
    await noHorizontalScroll(page, '4 hands');
    for (let i = 0; i < 4; i += 1) {
      await ready(page, 'Stand');
      await btn(page, 'Stand').click();
    }
    await expect(status(page)).toHaveText('4 hands · Net +$40');
    await noHorizontalScroll(page, 'result');
  });

  test('no console errors other than failed card image loads', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !isImageFailure(msg)) errors.push(`${msg.text()} @ ${msg.location()?.url}`);
    });
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    await open(page, { stack: ['5S', '10H', '6D', '8C', '10S', '10S', '10H', '2D', '7C', '6S', '5H'] });
    await bet10(page);
    await deal(page);
    await ready(page, 'Double');
    await btn(page, 'Double').click();
    await expect(status(page)).toHaveText('You win +$20');
    await btn(page, 'Rebet $10 & deal').click();
    await ready(page);
    await btn(page, 'Hit').click();
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(status(page)).toHaveText('You win +$10');
    expect(errors).toEqual([]);
  });
});

// ------------------------------------------------------------------------------------------
test.describe('accessibility (quick pass)', () => {
  test('keyboard focus is visible on chips and action buttons', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    for (let i = 0; i < 15; i += 1) {
      await page.keyboard.press('Tab');
      if (await chip(page, 5).evaluate((el) => el === document.activeElement)) break;
    }
    const ring = (loc) =>
      loc.evaluate((el) => {
        const s = getComputedStyle(el);
        return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), visible: el.matches(':focus-visible') };
      });
    const r1 = await ring(chip(page, 5));
    expect(r1.visible).toBe(true);
    expect(r1.style).not.toBe('none');
    expect(r1.width).toBeGreaterThanOrEqual(2);
    await page.keyboard.press('1');
    await page.keyboard.press('1');
    await page.keyboard.press('Enter'); // on a chip: activates it (adds $5) — per keyboard map
    await expect(status(page)).toHaveText('Bet $15 · Deal when ready');
    await btn(page, 'Deal').focus();
    await page.keyboard.press('Enter');
    await ready(page);
    await expect(btn(page, 'Hit')).toBeFocused();
    const r2 = await ring(btn(page, 'Hit'));
    expect(r2.style).not.toBe('none');
    expect(r2.width).toBeGreaterThanOrEqual(2);
  });

  test('live region announces the deal and the result', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'] });
    await bet10(page);
    await expect(live(page)).toHaveText('Bet $10. Bankroll $990.');
    await deal(page);
    await ready(page);
    await expect(live(page)).toHaveText(/^(You: 10 of spades, 2 of diamonds, 12\. Dealer shows 10 of hearts\.|Dealer checks for blackjack\.)$/);
    await btn(page, 'Hit').click();
    await expect(live(page)).toHaveText('You draw 6 of spades. 18.');
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    await expect(live(page)).toHaveText('You win $10. Bankroll $1,010.');
  });

  test('reduced-motion round completes (split aces, dealer draws)', async ({ page }) => {
    // T24: split aces stand at once; dealer 7H 10C stands. Net $0
    await open(page, { stack: ['AS', '7H', 'AD', '10C', 'AH', '8S', '5S'], reducedMotion: true });
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    await bet10(page);
    await deal(page);
    await ready(page, 'Split');
    await btn(page, 'Split').click();
    await expect(status(page)).toHaveText('2 hands · Net $0');
    await expect(bankroll(page)).toHaveText('Play-money balance $1,000');
  });

  // Style guide §4: "With reduced motion, keep the spans static."
  test('BUG-1 aurora background is static under reduced motion', async ({ page }) => {
    await open(page, { reducedMotion: true });
    const names = await page.locator('.aurora span').evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).animationName),
    );
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toBe('none');
  });

  // MI-17 RM: "the pill shows without the rise".
  test('BUG-2 delta pill does not rise under reduced motion', async ({ page }) => {
    await open(page, { stack: ['10S', '10H', '2D', '7C', '6S', '5H'], reducedMotion: true });
    await bet10(page);
    await deal(page);
    await ready(page);
    await btn(page, 'Hit').click();
    await ready(page, 'Stand');
    await btn(page, 'Stand').click();
    const pill = page.locator('.delta-pill');
    await expect(pill).toHaveText('+$10');
    const transforms = await pill.evaluate((el) =>
      el.getAnimations().flatMap((a) => a.effect.getKeyframes().map((k) => k.transform).filter(Boolean)),
    );
    const moving = transforms.filter((t) => !/^(none|translateY\(0(px)?\))$/.test(t));
    expect(moving, 'delta pill keyframes still move it').toEqual([]);
  });
});

// Style guide §8.5: phone header fits a "$99,999.50" bankroll at 360px; Fast play leaves the header at <= 400px.
test('BUG-3 header fits a $99,999.50 bankroll without horizontal scroll', async ({ page }) => {
  await open(page, { bankroll: 99999.5 });
  await expect(bankroll(page)).toHaveText('Play-money balance $99,999.50');
  await noHorizontalScroll(page, 'header with $99,999.50');
  const header = await page.locator('.app-header').evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(header[0], 'header content wider than header').toBeLessThanOrEqual(header[1]);
  if (page.viewportSize().width <= 400) {
    await expect(page.locator('.app-header').getByRole('switch', { name: 'Fast play' })).toBeHidden();
  }
});
