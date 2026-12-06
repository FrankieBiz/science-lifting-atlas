import { expect, type Page } from '@playwright/test';

export type CrawlReport = Readonly<{
  pages: string[];
  failures: string[];
}>;

/**
 * Visit every same-origin page reachable from `/` and record anything a
 * visitor would notice as broken: a non-OK page or subresource, an uncaught
 * script error, a console error, a missing `#fragment` target, or a page that
 * scrolls sideways at the current viewport.
 */
export async function crawlSite(page: Page): Promise<CrawlReport> {
  const failures: string[] = [];
  let current = '/';

  page.on('response', (response) => {
    if (response.status() >= 400) {
      failures.push(`${current}: HTTP ${response.status()} ${response.url()}`);
    }
  });
  page.on('pageerror', (error) => {
    failures.push(`${current}: page error ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') {
      failures.push(`${current}: console error ${message.text()}`);
    }
  });

  const queue = ['/'];
  const seen = new Set<string>();
  const anchors: Array<{ from: string; path: string; hash: string }> = [];

  while (queue.length > 0) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);
    current = path;

    await page.goto(path, { waitUntil: 'networkidle' });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    if (overflow > 0)
      failures.push(`${path}: scrolls sideways by ${overflow}px`);

    const hrefs = await page.$$eval('a[href]', (links) =>
      links.map((link) => (link as HTMLAnchorElement).href),
    );
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== new URL(page.url()).origin) continue;
      if (url.hash)
        anchors.push({ from: path, path: url.pathname, hash: url.hash });
      if (!seen.has(url.pathname)) queue.push(url.pathname);
    }
  }

  for (const { from, path, hash } of anchors) {
    current = path;
    await page.goto(path);
    const id = decodeURIComponent(hash.slice(1));
    const found = await page.evaluate(
      (target) => document.getElementById(target) !== null,
      id,
    );
    if (!found) failures.push(`${from}: link to ${path}${hash} has no target`);
  }

  return { pages: [...seen].sort(), failures: [...new Set(failures)] };
}

export async function expectNoFailures(report: CrawlReport) {
  expect(report.failures, report.failures.join('\n')).toEqual([]);
}
