import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The evidence graph in `public/data/` carries reviewed claims that the owner
 * has not published yet (publicationState "unpublished"), with their
 * plain-language statements. The public site never links them, but a static
 * host still serves the raw JSON to anyone who asks. Public builds therefore
 * ship the graph without unpublished nodes and the edges that touch them;
 * the local owner-review build keeps the full graph. The data files
 * themselves are not changed.
 */
export const GRAPH_FILE = 'data/evidence-graph.v1.json';

/**
 * @template {{ id: string, publicationState?: string }} N
 * @template {{ from: string, to: string }} E
 * @param {{ nodes: N[], edges: E[] }} graph
 * @returns {{ nodes: N[], edges: E[] }}
 */
export function publicGraph(graph) {
  const hidden = new Set(
    graph.nodes
      .filter((node) => node.publicationState === 'unpublished')
      .map((node) => node.id),
  );
  return {
    ...graph,
    nodes: graph.nodes.filter((node) => !hidden.has(node.id)),
    edges: graph.edges.filter(
      (edge) => !hidden.has(edge.from) && !hidden.has(edge.to),
    ),
  };
}

/**
 * @param {{ keepUnpublished: () => boolean }} options
 * @returns {import('astro').AstroIntegration}
 */
export function publicEvidenceGraph({ keepUnpublished }) {
  return {
    name: 'sbla-public-evidence-graph',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (keepUnpublished()) return;
        const file = join(fileURLToPath(dir), GRAPH_FILE);
        const graph = JSON.parse(await readFile(file, 'utf8'));
        await writeFile(file, `${JSON.stringify(publicGraph(graph))}\n`);
      },
    },
  };
}
