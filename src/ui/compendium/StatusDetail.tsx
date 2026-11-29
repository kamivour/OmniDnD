import { useMemo, useState, type ReactNode } from 'react';
import { entryKind } from '../../engine/catalog';
import type { Registry } from '../../engine/registry';
import type { StatusDef } from '../../engine/schema';
import { registry as bundled } from '../../data/registry';
import { Markdown } from '../components/Markdown';
import { cx } from '../cx';
import { CompendiumArt } from './CompendiumArt';
import { Section } from './CompendiumDetail';
import { STATUS_GROUP_LABELS, TONE_LABELS } from './compendium-model';
import { statusTextRenderer } from './status-render';
import { causedByIds } from './status-model';

const FIRST = 12;

const TONE_CLASS = {
  harmful: 'text-type-debuff',
  helpful: 'text-type-buff',
  mixed: 'text-text-muted',
} as const;

/** Read-only page for one condition or effect: what it does, how it ends, what removes or causes it. */
export function StatusDetail({
  status,
  onOpen,
  action,
  titleInSheet = false,
  registry = bundled,
}: {
  status: StatusDef;
  /** Opens a spell or other entry the page names. */
  onOpen: (id: string) => void;
  action?: ReactNode;
  titleInSheet?: boolean;
  registry?: Registry;
}) {
  const [showAll, setShowAll] = useState(false);
  const text = statusTextRenderer([status.id]);
  const condition = status.conditionId ? registry.get('condition', status.conditionId) : undefined;
  const causes = useMemo(() => causedByIds(status, registry), [status, registry]);
  const shownCauses = showAll ? causes : causes.slice(0, FIRST);
  const entries = (ids: readonly string[]) =>
    ids.map((id) => {
      const entry = registry.entries.get(id);
      return { id, name: entry?.name ?? id, linked: Boolean(entry && entryKind(entry)) };
    });
  return (
    <article aria-label={status.name} className="flex min-w-0 flex-col gap-4 text-sm">
      <header className={cx('flex items-center gap-4', !titleInSheet && 'pr-7')}>
        <CompendiumArt entry={status} large />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          {!titleInSheet && <h2 className="font-display text-lg wrap-anywhere">{status.name}</h2>}
          <p className="text-sm font-medium">
            <span className={TONE_CLASS[status.tone]}>{TONE_LABELS[status.tone]}</span>
            {' · '}
            {STATUS_GROUP_LABELS[status.group]}
          </p>
          {action}
        </div>
      </header>
      <Section title={condition ? 'What it does (SRD 5.1)' : 'What it does'}>
        {condition?.fullText ? (
          <Markdown text={condition.fullText} renderText={text} />
        ) : (
          <p>{status.summary && text(status.summary.effect)}</p>
        )}
      </Section>
      <Section title="How it ends">
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {status.ends.map((line) => (
            <li key={line}>{text(line)}</li>
          ))}
        </ul>
      </Section>
      {status.removedBy?.length ? (
        <Section title="Removed or countered by">
          <EntryList items={entries(status.removedBy)} onOpen={onOpen} />
        </Section>
      ) : null}
      {causes.length > 0 && (
        <Section title="Caused by">
          <EntryList items={entries(shownCauses)} onOpen={onOpen} />
          {causes.length > FIRST && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll(!showAll)}
              className="min-h-11 self-start text-accent underline"
            >
              {showAll ? 'Show fewer' : `Show all ${causes.length}`}
            </button>
          )}
        </Section>
      )}
    </article>
  );
}

function EntryList({
  items,
  onOpen,
}: {
  items: { id: string; name: string; linked: boolean }[];
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="flex flex-col">
      {items.map(({ id, name, linked }) => (
        <li key={id}>
          {linked ? (
            <button
              type="button"
              onClick={() => onOpen(id)}
              className="min-h-11 text-left text-accent underline"
            >
              {name}
            </button>
          ) : (
            <span className="inline-flex min-h-11 items-center">{name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
