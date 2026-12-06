import type { Server } from 'node:http';
import { readdir, stat } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { serveStaticDirectory } from '../../scripts/portability/static-server.mjs';
import {
  collectSameOriginNavigationReferences,
  collectSameOriginResourceReferences,
  isPathInsideMount,
} from './portability/resource-references';
import { closeServer } from './portability/server-lifecycle';

const DIST = resolve(import.meta.dirname, '../../dist');

/**
 * ADR 0003 claims the build artifact is host-independent: it needs no
 * Cloudflare, Astro, or Node runtime, only a plain static file server. These
 * tests hold that claim to a generic `node:http` server so it cannot silently
 * regress — for example if a task introduces an SSR adapter, a redirect rule, or
 * a host-specific header dependency.
 */
describe('build artifact portability', () => {
  let rootServer: Server | undefined;
  let subpathServer: Server | undefined;
  let rootUrl: string | undefined;
  let subpathUrl: string | undefined;

  beforeAll(async () => {
    await stat(DIST).catch(() => {
      throw new Error(
        `dist/ not found at ${DIST}. Run "pnpm build" before the portability check.`,
      );
    });

    rootServer = await serveStaticDirectory(DIST, '/');
    try {
      subpathServer = await serveStaticDirectory(
        DIST,
        '/science-lifting-atlas/',
      );
    } catch (startupError) {
      try {
        await closeServer(rootServer);
      } catch (closeError) {
        throw new AggregateError(
          [startupError, closeError],
          'The subpath server failed to start and the root server failed to close.',
        );
      } finally {
        rootServer = undefined;
      }
      throw startupError;
    }

    const rootPort = (rootServer.address() as { port: number }).port;
    const subPort = (subpathServer.address() as { port: number }).port;
    rootUrl = `http://127.0.0.1:${rootPort}`;
    subpathUrl = `http://127.0.0.1:${subPort}`;
  });

  afterAll(async () => {
    const servers = [rootServer, subpathServer];
    rootServer = undefined;
    subpathServer = undefined;

    const results = await Promise.allSettled(servers.map(closeServer));
    const errors = results
      .filter((result) => result.status === 'rejected')
      .map((result) => result.reason);
    if (errors.length > 0) {
      throw new AggregateError(errors, 'Failed to close portability servers.');
    }
  });

  it('serves the home page from a generic static server with no runtime', async () => {
    const response = await fetch(`${requireUrl(rootUrl, 'root')}/`);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('Science-Based Lifting Atlas');
    expect(html).toContain('Evidence-first resistance training anatomy');
  });

  it('keeps and serves every homepage resource inside both deployment mounts', async () => {
    const deployments = [
      { pageUrl: `${requireUrl(rootUrl, 'root')}/`, mount: '/' },
      {
        pageUrl: `${requireUrl(subpathUrl, 'subpath')}/science-lifting-atlas/`,
        mount: '/science-lifting-atlas/',
      },
    ];

    for (const deployment of deployments) {
      const page = await fetch(deployment.pageUrl);
      expect(page.status).toBe(200);
      const references = collectSameOriginResourceReferences(
        await page.text(),
        page.url,
      );
      expect(references.length).toBeGreaterThan(0);

      for (const reference of references) {
        expect(
          isPathInsideMount(reference.url.pathname, deployment.mount),
          `${reference.attribute} resource ${reference.raw} must remain inside ${deployment.mount}`,
        ).toBe(true);
        expect(
          (await fetch(reference.url)).status,
          `${reference.attribute} resource ${reference.raw} must resolve under ${deployment.mount}`,
        ).toBe(200);
      }
    }
  });

  it('needs no server-side redirect or rewrite rule to serve the index', async () => {
    const response = await fetch(`${requireUrl(rootUrl, 'root')}/`, {
      redirect: 'manual',
    });
    expect(response.status).toBe(200);
  });

  it('keeps same-origin navigation inside both deployment mounts', async () => {
    const deployments = [
      { pageUrl: `${requireUrl(rootUrl, 'root')}/`, mount: '/' },
      {
        pageUrl: `${requireUrl(subpathUrl, 'subpath')}/science-lifting-atlas/`,
        mount: '/science-lifting-atlas/',
      },
    ];

    for (const deployment of deployments) {
      const page = await fetch(deployment.pageUrl);
      const references = collectSameOriginNavigationReferences(
        await page.text(),
        page.url,
      );

      expect(references.length).toBeGreaterThan(0);

      for (const reference of references) {
        expect(
          isPathInsideMount(reference.url.pathname, deployment.mount),
          `navigation ${reference.raw} must remain inside ${deployment.mount}`,
        ).toBe(true);
        expect((await fetch(reference.url)).status).toBe(200);
      }
    }
  });
});

describe('every route stays inside both deployment mounts', () => {
  let rootServer: Server | undefined;
  let subpathServer: Server | undefined;
  let mounts: Array<{ origin: string; mount: string }> = [];
  let routes: string[] = [];

  beforeAll(async () => {
    rootServer = await serveStaticDirectory(DIST, '/');
    subpathServer = await serveStaticDirectory(DIST, '/science-lifting-atlas/');
    const port = (server: Server) =>
      (server.address() as { port: number }).port;
    mounts = [
      { origin: `http://127.0.0.1:${port(rootServer)}`, mount: '/' },
      {
        origin: `http://127.0.0.1:${port(subpathServer)}`,
        mount: '/science-lifting-atlas/',
      },
    ];
    // ADR 0003: nested routes must be checked at both mounts, not only the
    // homepage. Every emitted page, as its directory URL.
    routes = (await readdir(DIST, { recursive: true }))
      .filter((file) => file.endsWith('index.html'))
      .map((file) =>
        relative(DIST, resolve(DIST, file))
          .split(sep)
          .slice(0, -1)
          .map((part) => `${part}/`)
          .join(''),
      )
      .sort();
  });

  afterAll(async () => {
    await Promise.allSettled([rootServer, subpathServer].map(closeServer));
  });

  it('finds the nested routes, including the body explorer', () => {
    expect(routes).toContain('');
    expect(routes).toContain('explore/');
  });

  it('resolves every page resource and link inside the mount', async () => {
    for (const { origin, mount } of mounts) {
      for (const route of routes) {
        const page = await fetch(`${origin}${mount}${route}`);
        expect(page.status, `${mount}${route}`).toBe(200);
        const html = await page.text();
        const references = [
          ...collectSameOriginResourceReferences(html, page.url),
          ...collectSameOriginNavigationReferences(html, page.url),
        ];
        for (const reference of references) {
          expect(
            isPathInsideMount(reference.url.pathname, mount),
            `${mount}${route}: ${reference.raw} must remain inside ${mount}`,
          ).toBe(true);
          expect(
            (await fetch(reference.url)).status,
            `${mount}${route}: ${reference.raw} must resolve`,
          ).toBe(200);
        }
      }
    }
  });

  it('serves the explorer models and posters from its relative asset base', async () => {
    for (const { origin, mount } of mounts) {
      const pageUrl = `${origin}${mount}explore/`;
      const html = await (await fetch(pageUrl)).text();
      // The explorer script fetches models from this data attribute at run
      // time, which an HTML reference scan cannot see.
      const base = /data-asset-base="([^"]+)"/.exec(html)?.[1];
      expect(base, 'explorer asset base').toBeTruthy();
      for (const file of [
        'models/body-core.glb',
        'models/body-deep.glb',
        'models/manifest.json',
        'models/LICENSE.md',
        'poster.webp',
        'poster-wide.webp',
      ]) {
        const url = new URL(`${base}${file}`, pageUrl);
        expect(isPathInsideMount(url.pathname, mount), url.pathname).toBe(true);
        expect((await fetch(url)).status, url.pathname).toBe(200);
      }
    }
  });
});

function requireUrl(value: string | undefined, label: string): string {
  if (!value) throw new Error(`The ${label} portability server did not start.`);
  return value;
}
