import { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { updateJournalNarrative } from '../../engine/commands/journal';
import type { Journal } from '../../engine/schema';
import { useCommand } from '../commands/command-context';
import { Markdown } from '../components/Markdown';
import { Field, inputClass } from '../components/fields';
import { Sheet } from '../components/Sheet';
import { useCharacter } from '../hooks/useCharacter';
import { PlayerOnly } from '../party/PlayerOnly';
import { activeDmSession, useDmEdits } from '../../state/dm-edits';

/** The character's story: backstory, the four traits, relationships and appearance (D285). */
export function BackstoryScreen() {
  const { state } = useCharacter();
  const journal = state.build.journal;
  const [editing, setEditing] = useState(false);
  const dmEdit = activeDmSession(useDmEdits(), state.build.id);
  if (dmEdit)
    return (
      <PlayerOnly title="Backstory">
        <BackstoryView journal={journal} />
      </PlayerOnly>
    );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl text-text">Backstory</h1>
          <p className="text-xs text-text-muted">
            Where your character comes from, what drives them and who they care about.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-btn bg-surface px-4 text-sm font-semibold text-text hover:bg-surface-2 sm:self-auto"
        >
          <Edit2 size={16} aria-hidden />
          Edit backstory
        </button>
      </header>

      <BackstoryView journal={journal} />

      {editing && <BackstoryEditor journal={journal} onClose={() => setEditing(false)} />}
    </div>
  );
}

/** Read-only story cards, shared by the Backstory screen and the party reader. */
export function BackstoryView({ journal }: { journal: Journal }) {
  const appearance = Object.entries(journal.appearance ?? {});
  return (
    <div className="flex flex-col gap-4">
      <TraitCard
        id="backstory-text"
        title="Story"
        text={journal.backstory}
        placeholder="No backstory yet."
      />
      <div id="backstory-traits" className="grid gap-4 sm:grid-cols-2">
        <TraitCard title="Personality Traits" text={journal.personality} />
        <TraitCard title="Ideals" text={journal.ideals} />
        <TraitCard title="Bonds" text={journal.bonds} />
        <TraitCard title="Flaws" text={journal.flaws} />
      </div>
      {journal.relationships && (
        <TraitCard title="Relationships & Allies" text={journal.relationships} />
      )}
      {appearance.length > 0 && (
        <section
          aria-labelledby="appearance-heading"
          className="rounded-card border border-border bg-surface p-4"
        >
          <h2 id="appearance-heading" className="mb-3 text-sm font-semibold text-text">
            Appearance
          </h2>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {appearance.map(([key, val]) => (
              <div key={key} className="flex min-w-0 flex-col">
                <dt className="text-xs capitalize text-text-muted">{key}</dt>
                <dd className="text-sm font-medium text-text wrap-anywhere">{val}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function BackstoryEditor({ journal, onClose }: { journal: Journal; onClose: () => void }) {
  const { run } = useCommand();
  const [backstory, setBackstory] = useState(journal.backstory ?? '');
  const [personality, setPersonality] = useState(journal.personality ?? '');
  const [ideals, setIdeals] = useState(journal.ideals ?? '');
  const [bonds, setBonds] = useState(journal.bonds ?? '');
  const [flaws, setFlaws] = useState(journal.flaws ?? '');
  const [relationships, setRelationships] = useState(journal.relationships ?? '');

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(updateJournalNarrative, {
      backstory: backstory.trim() || undefined,
      personality: personality.trim() || undefined,
      ideals: ideals.trim() || undefined,
      bonds: bonds.trim() || undefined,
      flaws: flaws.trim() || undefined,
      relationships: relationships.trim() || undefined,
    });
    onClose();
  };

  const area = (id: string, label: string, value: string, set: (v: string) => void, rows = 2) => (
    <Field label={label} htmlFor={id}>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => set(e.target.value)}
        className={inputClass}
      />
    </Field>
  );

  return (
    <Sheet
      open
      onOpenChange={(open) => !open && onClose()}
      title="Edit backstory"
      description="Story, traits and relationships. Formatting: **bold**, *italic*, - lists."
    >
      <form onSubmit={save} className="flex flex-col gap-4">
        {area('backstory-backstory', 'Backstory', backstory, setBackstory, 8)}
        {area('backstory-personality', 'Personality Traits', personality, setPersonality)}
        {area('backstory-ideals', 'Ideals', ideals, setIdeals)}
        {area('backstory-bonds', 'Bonds', bonds, setBonds)}
        {area('backstory-flaws', 'Flaws', flaws, setFlaws)}
        {area('backstory-relationships', 'Relationships', relationships, setRelationships)}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-btn px-4 text-sm text-text-muted hover:text-text"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-11 rounded-btn bg-accent px-5 text-sm font-semibold text-bg"
          >
            Save backstory
          </button>
        </div>
      </form>
    </Sheet>
  );
}

export function TraitCard({
  id,
  title,
  text,
  placeholder = 'None recorded.',
}: {
  id?: string;
  title: string;
  text?: string;
  placeholder?: string;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="flex min-w-0 flex-col gap-1 rounded-card border border-border bg-surface p-4"
    >
      <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">{title}</h2>
      {text ? (
        <Markdown text={text} className="text-sm text-text wrap-anywhere" />
      ) : (
        <p className="text-sm italic text-text-muted">{placeholder}</p>
      )}
    </section>
  );
}
