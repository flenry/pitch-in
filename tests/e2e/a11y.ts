import { expect, type Page } from '@playwright/test';

/**
 * Hosted accessibility gate, run on every screen of the core journey in light AND dark mode, at rest AND with
 * each control focused: every control at least 44px tall, every piece of text (including placeholders, links
 * and disabled controls) at least 4.5:1 against what is actually painted behind it. Added after independent verification found
 * these classes of defect three rounds running; it checks the class, not the instances.
 */
export async function expectAccessible(page: Page, screen: string) {
  const problems: string[] = [];
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.waitForTimeout(350); // let colour transitions settle before measuring
    problems.push(...(await audit(page)).map((p) => `${colorScheme}: ${p}`));
    const count = await page.locator('a, button:not([disabled]), input:not([type=hidden]), select, textarea').count();
    for (let i = 0; i < count; i++) {
      const control = page.locator('a, button:not([disabled]), input:not([type=hidden]), select, textarea').nth(i);
      if (!(await control.isVisible())) continue;
      await page.keyboard.press('Tab'); // real keyboard focus, so :focus-visible applies
      await control.focus();
      await page.waitForTimeout(200);
      problems.push(...(await focusIndicator(page)).map((p) => `${colorScheme}, focused: ${p}`));
      problems.push(...(await audit(page, true)).map((p) => `${colorScheme}, focused: ${p}`));
    }
  }
  await page.emulateMedia({ colorScheme: null });
  expect([...new Set(problems)], `${screen}: accessibility problems`).toEqual([]);
}

/**
 * The house focus style: the focused control has a solid ink outline (>= 2px), or it sits in a list row that shows
 * an inset ink outline. Anything else (browser default blue, translucent rings, no indicator) is reported.
 */
function focusIndicator(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return [];
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--outline').trim();
    const ctx = document.createElement('canvas').getContext('2d')!;
    const norm = (c: string) => { ctx.fillStyle = '#000'; ctx.fillStyle = c; return ctx.fillStyle; };
    const cs = getComputedStyle(el);
    const outlined = cs.outlineStyle === 'solid' && parseFloat(cs.outlineWidth) >= 2 && norm(cs.outlineColor) === norm(ink);
    const row = el.closest('[class*="shadow-[inset"]');
    const rowShadow = row ? getComputedStyle(row).boxShadow : '';
    const inRow = Boolean(row) && /inset/.test(rowShadow) && rowShadow.includes(norm(ink).startsWith('#') ? (() => { const h = norm(ink); return `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`; })() : ink);
    const name = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 32);
    if (outlined && inRow) return [`two focus indicators (outline and row): ${name}`];
    return outlined || inRow ? [] : [`focus indicator not ink (${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}): ${name}`];
  });
}

/** The bundled house typeface actually loaded and is what headings render in (not a silent fallback). */
export async function expectHouseTypeface(page: Page) {
  const type = await page.evaluate(async () => {
    await document.fonts.ready;
    const heading = document.querySelector('h1') ?? document.body;
    return {
      first: getComputedStyle(heading).fontFamily.split(',')[0]!.replace(/["']/g, '').trim(),
      loaded: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Nunito Variable' && f.status === 'loaded'),
    };
  });
  expect(type, 'house typeface').toEqual({ first: 'Nunito Variable', loaded: true });
}

function audit(page: Page, focusedOnly = false) {
  return page.evaluate((focusedOnly) => {
    const out: string[] = [];
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!, d[3]! / 255] as const; };
    // Composite the element's ancestors' backgrounds (bottom up), so translucent tints are measured as painted.
    const painted = (el: Element) => {
      const layers: (readonly [number, number, number, number])[] = [];
      for (let n: Element | null = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        const c = rgba(cs.backgroundColor);
        if (c[3] > 0) layers.push(c);
        const inset = /inset/.test(cs.boxShadow);
        if (c[3] >= 1 && !inset) break;
      }
      let [r, g, b] = rgba(getComputedStyle(document.documentElement).backgroundColor).slice(0, 3) as number[];
      if (!getComputedStyle(document.documentElement).backgroundColor.match(/[1-9]/)) [r, g, b] = rgba(getComputedStyle(document.body).backgroundColor).slice(0, 3) as number[];
      for (const [lr, lg, lb, a] of layers.reverse()) { r = lr * a + r! * (1 - a); g = lg * a + g! * (1 - a); b = lb * a + b! * (1 - a); }
      return [r!, g!, b!];
    };
    const lum = ([r, g, b]: number[]) => [r!, g!, b!].map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
    // Opacity fades text without changing its colour, so include the opacity of the element and its ancestors.
    const opacity = (el: Element) => { let o = 1; for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
    const ratio = (fg: string, el: Element) => { const c = rgba(fg); const f = [c[0], c[1], c[2], c[3] * opacity(el)] as const; const bg = painted(el); const fgc = [f[0] * f[3] + bg[0]! * (1 - f[3]), f[1] * f[3] + bg[1]! * (1 - f[3]), f[2] * f[3] + bg[2]! * (1 - f[3])]; const a = lum(fgc), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    const visible = (e: Element) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0'; };
    const name = (e: Element) => (e.getAttribute('aria-label') || e.textContent || (e as HTMLInputElement).placeholder || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 32);
    const focusRoot = document.activeElement?.closest('[class*="focus-within"]') ?? document.activeElement;
    const scope = focusedOnly && focusRoot ? [focusRoot, ...focusRoot.querySelectorAll('*')] : [...document.querySelectorAll('body *')];

    for (const el of scope) {
      if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
      if (!focusedOnly && el.matches('a, button, input:not([type=hidden]), select, textarea') && el.getBoundingClientRect().height < 44) {
        out.push(`target ${Math.round(el.getBoundingClientRect().height)}px: ${name(el)}`);
      }
      // Disabled controls are measured like any other: the house rule has no exemption for them.
      const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      if (ownText) { const r = ratio(getComputedStyle(el).color, el); if (r < 4.5) out.push(`text ${r.toFixed(2)}: ${name(el)}`); }
      if ((el as HTMLInputElement).placeholder && !(el as HTMLInputElement).value) { const r = ratio(getComputedStyle(el, '::placeholder').color, el); if (r < 4.5) out.push(`placeholder ${r.toFixed(2)}: ${name(el)}`); }
      if (el.matches('input[type=date], input[type=time]')) { const r = ratio(getComputedStyle(el).color, el); if (r < 4.5) out.push(`field text ${r.toFixed(2)}: ${name(el)}`); }
    }
    return out;
  }, focusedOnly);
}
