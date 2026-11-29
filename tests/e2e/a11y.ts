import { expect, type Page } from '@playwright/test';

/**
 * Hosted checks for two classes of defect found by independent verification:
 * touch targets under 44px, and text (including placeholders and text links) under 4.5:1 contrast.
 */
export async function expectAccessible(page: Page, screen: string) {
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const rgb = (c: string) => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return { r: r!, g: g!, b: b!, a: a! / 255 };
    };
    const lum = ({ r, g, b }: { r: number; g: number; b: number }) => {
      const f = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const background = (el: Element | null) => {
      for (let n = el; n; n = n.parentElement) {
        const c = rgb(getComputedStyle(n).backgroundColor);
        if (c.a > 0.9) return c;
      }
      return rgb(getComputedStyle(document.body).backgroundColor);
    };
    const ratio = (fg: string, el: Element) => {
      const a = lum(rgb(fg)), b = lum(background(el));
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const visible = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    for (const el of document.querySelectorAll('a, button, input:not([type=hidden]):not([readonly]), select, textarea')) {
      if (!visible(el)) continue;
      const name = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30);
      const h = el.getBoundingClientRect().height;
      if (h < 44) out.push(`target ${Math.round(h)}px: ${name}`);
      if ((el as HTMLInputElement).placeholder) {
        const r = ratio(getComputedStyle(el, '::placeholder').color, el);
        if (r < 4.5) out.push(`placeholder contrast ${r.toFixed(2)}: ${name}`);
      }
      if (el.matches('a, button') && el.textContent?.trim()) {
        const r = ratio(getComputedStyle(el).color, el);
        if (r < 4.5) out.push(`text contrast ${r.toFixed(2)}: ${name}`);
      }
    }
    return out;
  });
  expect(problems, `${screen}: accessibility problems`).toEqual([]);
}
