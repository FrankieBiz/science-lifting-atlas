/**
 * Reviewed anatomy and movement-lens content for the body explorer.
 *
 * The page embeds one payload (see BodyExplorer.astro): public builds carry
 * only claims that passed independent review; local owner-review builds carry
 * every draft, marked `draft: true`. Rendering is plain DOM so the visual lane
 * can restyle it through the `bx-anatomy`, `bx-cite` and `bx-lens` classes.
 */

export interface SourceLink {
  id: string;
  loc: string;
}

export interface Fact {
  text: string;
  certainty: string;
  qualifier?: string;
  sources: SourceLink[];
}

export interface LensItem extends Fact {
  structure: string;
  role: 'prime' | 'synergist' | 'stabilizer';
}

export interface Lift {
  id: string;
  name: string;
  jointActions: string;
  phaseNote?: string;
  /** Drafted items for this lift that have not passed review yet. */
  pendingItems?: number;
  items: LensItem[];
}

export interface SourceInfo {
  label: string;
  citation: string;
  url: string;
  licence: string | null;
}

export interface EvidencePayload {
  draft: boolean;
  review: { reviewer: string; reviewedAt: string | null } | null;
  counts: { drafted: number; published: number; withheld: number };
  roleDefinitions: Record<string, string>;
  certaintyDefinitions: Record<string, string>;
  structures: Record<string, Partial<Record<FactField, Fact>>>;
  lifts: Lift[];
  sources: Record<string, SourceInfo>;
}

export type FactField = 'origin' | 'insertion' | 'innervation' | 'actions';

export const FACT_LABELS: Record<FactField, string> = {
  origin: 'Origin',
  insertion: 'Insertion',
  innervation: 'Nerve supply',
  actions: 'Actions',
};

export const ROLE_LABELS: Record<LensItem['role'], string> = {
  prime: 'Prime movers',
  synergist: 'Synergists',
  stabilizer: 'Stabilizers',
};

export const CERTAINTY_LABELS: Record<string, string> = {
  'established-descriptive-fact': 'Established anatomy',
  moderate: 'Moderate certainty',
  low: 'Low certainty',
  inference: 'Inferred from anatomy',
};

export const ISSUE_URL =
  'https://github.com/FrankieBiz/science-lifting-atlas/issues/new';

/** A prefilled GitHub issue for reporting an error in one card. */
export function correctionUrl(structureId: string, name: string): string {
  const params = new URLSearchParams({
    title: `Anatomy correction: ${name}`,
    body: [
      `Structure: ${name} (\`${structureId}\`)`,
      '',
      'What is wrong:',
      '',
      'What it should say, with a source (book and page, or DOI/PMID):',
      '',
    ].join('\n'),
  });
  return `${ISSUE_URL}?${params.toString()}`;
}

export function parseEvidence(
  json: string | undefined,
): EvidencePayload | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as EvidencePayload;
  } catch {
    return null;
  }
}

/**
 * Facts for a structure. A part (e.g. one deltoid head) shows its own facts
 * and falls back to its parent muscle's for fields it has none of.
 */
export function factsFor(
  payload: EvidencePayload,
  structureId: string,
  muscleId: string,
): Array<{ field: FactField; fact: Fact; inherited: boolean }> {
  const own = payload.structures[structureId] ?? {};
  const parent =
    structureId === muscleId ? {} : (payload.structures[muscleId] ?? {});
  const rows: Array<{ field: FactField; fact: Fact; inherited: boolean }> = [];
  for (const field of Object.keys(FACT_LABELS) as FactField[]) {
    const fact = own[field] ?? parent[field];
    if (fact) rows.push({ field, fact, inherited: !own[field] });
  }
  return rows;
}

/** Lifts in which any of the given structures has a lens role. */
export function liftsFor(
  payload: EvidencePayload,
  ids: string[],
): Array<{ lift: Lift; item: LensItem }> {
  const wanted = new Set(ids);
  const out: Array<{ lift: Lift; item: LensItem }> = [];
  for (const lift of payload.lifts) {
    const item = lift.items.find((entry) => wanted.has(entry.structure));
    if (item) out.push({ lift, item });
  }
  return out;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** "Gray 1918, p. 433 · StatPearls: Latissimus Dorsi, Nerves" */
export function citeLine(payload: EvidencePayload, fact: Fact): HTMLElement {
  const line = el('span', 'bx-cite');
  fact.sources.forEach((link, index) => {
    if (index > 0) line.append(' · ');
    const info = payload.sources[link.id];
    const label = info?.label ?? link.id;
    const a = el('a', undefined, label);
    a.href = info?.url ?? '#';
    a.rel = 'noopener';
    a.title = `${info?.citation ?? label} — ${link.loc}`;
    line.append(a);
    line.append(el('span', 'bx-cite__loc', `, ${link.loc}`));
  });
  return line;
}

/** Build the anatomy rows for the card into a <dl>. */
export function renderFacts(
  dl: HTMLElement,
  payload: EvidencePayload,
  rows: ReturnType<typeof factsFor>,
): void {
  dl.replaceChildren();
  for (const { field, fact, inherited } of rows) {
    const row = el('div');
    const dt = el('dt', undefined, FACT_LABELS[field]);
    const dd = el('dd');
    dd.append(el('span', 'bx-anatomy__text', fact.text));
    if (inherited) dd.append(el('span', 'bx-anatomy__scope', 'Whole muscle'));
    if (fact.qualifier) {
      dd.append(el('span', 'bx-anatomy__qualifier', fact.qualifier));
    }
    dd.append(citeLine(payload, fact));
    row.append(dt, dd);
    dl.append(row);
  }
}

/** One lift, grouped by role, with a select button per muscle. */
export function renderLift(
  container: HTMLElement,
  payload: EvidencePayload,
  lift: Lift,
  nameOf: (id: string) => string,
): void {
  container.replaceChildren();
  container.append(el('p', 'bx-lens__joints', lift.jointActions));
  for (const role of ['prime', 'synergist', 'stabilizer'] as const) {
    const items = lift.items.filter((item) => item.role === role);
    if (items.length === 0) continue;
    const group = el('section', 'bx-lens__group');
    group.dataset.role = role;
    group.append(el('h4', 'bx-lens__role', ROLE_LABELS[role]));
    const list = el('ul', 'bx-lens__items');
    for (const item of items) {
      const li = el('li', 'bx-lens__item');
      const button = el('button', 'bx-lens__muscle', nameOf(item.structure));
      button.type = 'button';
      button.dataset.select = item.structure;
      const tag = el(
        'span',
        'bx-lens__certainty',
        CERTAINTY_LABELS[item.certainty] ?? item.certainty,
      );
      tag.dataset.certainty = item.certainty;
      li.append(button, tag);
      if (item.text) li.append(el('p', 'bx-lens__note', item.text));
      li.append(citeLine(payload, item));
      list.append(li);
    }
    group.append(list);
    container.append(group);
  }
  if (lift.phaseNote) {
    container.append(el('p', 'bx-lens__phase', lift.phaseNote));
  }
  if (lift.pendingItems) {
    container.append(
      el(
        'p',
        'bx-lens__phase',
        'Other muscles for this lift are shown once they pass independent checking.',
      ),
    );
  }
}
