import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { publicGraph } from '../../scripts/build/public-graph.mjs';

const graph = JSON.parse(
  readFileSync('public/data/evidence-graph.v1.json', 'utf8'),
) as {
  nodes: Array<{ id: string; kind: string; publicationState?: string }>;
  edges: Array<{ from: string; to: string }>;
};

describe('public evidence graph', () => {
  it('drops unpublished nodes and every edge that touches them', () => {
    const result = publicGraph(graph);
    expect(
      result.nodes.some((node) => node.publicationState === 'unpublished'),
    ).toBe(false);
    const ids = new Set(result.nodes.map((node) => node.id));
    for (const edge of result.edges) {
      expect(ids.has(edge.from) && ids.has(edge.to)).toBe(true);
    }
  });

  it('keeps every source so the public source search still works', () => {
    const sources = graph.nodes.filter((node) => node.kind === 'source');
    expect(sources.length).toBeGreaterThan(0);
    expect(
      publicGraph(graph).nodes.filter((node) => node.kind === 'source'),
    ).toHaveLength(sources.length);
  });
});
