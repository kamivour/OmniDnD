import { useState } from 'react';
import { Link } from 'react-router';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { registry } from '../../data/registry';
import { entryKind, type CatalogEntry } from '../../engine/catalog';
import { addWish, editWish, removeWish, wishlistOf } from '../../engine/commands/journal';
import { WISH_TAGS, type Journal, type Wish, type WishTag } from '../../engine/schema';
import { KIND_NAMES } from '../compendium/compendium-model';
import { useCommand } from '../commands/command-context';
import { Field, inputClass } from '../components/fields';
import { Sheet } from '../components/Sheet';
import { cx } from '../cx';
import { useCharacter } from '../hooks/useCharacter';
import { PlayerOnly } from '../party/PlayerOnly';
import { activeDmSession, useDmEdits } from '../../state/dm-edits';

const TAG_LABELS: Record<WishTag, string> = { goal: 'Goal', item: 'Item', dm: 'For the DM' };

/** Side notes for the future: goals, wanted items, ideas for the DM (D286). */
export function WishlistScreen() {
  const { state } = useCharacter();
  const { run } = useCommand();
  const [text, setText] = useState('');
  const [tag, setTag] = useState<WishTag | ''>('');
  const [editing, setEditing] = useState<Wish>();
  const dmEdit = activeDmSession(useDmEdits(), state.build.id);
  const lines = wishlistOf(state.build.journal);
  const compendium = `/characters/${encodeURIComponent(state.build.id)}/compendium`;

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const result = run(addWish, {
      wish: { id: crypto.randomUUID(), text: text.trim(), ...(tag ? { tag } : {}) },
    });
    if (result.result !== 'blocked') setText('');
  };

  if (dmEdit)
    return (
      <PlayerOnly title="Wishlist">
        <WishlistView journal={state.build.journal} />
      </PlayerOnly>
    );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-4">
      <header>
        <h1 className="font-display text-xl text-text">Wishlist</h1>
        <p className="text-xs text-text-muted">
          Quick notes for later: goals, items you want, ideas to suggest to the DM. Party members
          can read this list.
        </p>
      </header>

      <form
        onSubmit={add}
        aria-label="Add to wishlist"
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <Field label="New note" htmlFor="wish-text" className="min-w-0 flex-1">
          <input
            id="wish-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="A cloak of elvenkind, revenge on the baron..."
            className={inputClass}
          />
        </Field>
        <div className="flex gap-2">
          <TagSelect id="wish-tag" value={tag} onChange={setTag} />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex min-h-11 items-center gap-2 self-end rounded-btn bg-accent px-4 text-sm font-semibold text-bg disabled:opacity-50"
          >
            <Plus size={16} aria-hidden />
            Add
          </button>
        </div>
      </form>

      {lines.length === 0 ? (
        <p className="rounded-card border border-border bg-surface p-4 text-sm text-text-muted">
          Nothing here yet. Add a note above, or use Plan this in the{' '}
          <Link to={compendium} className="text-accent underline">
            Compendium
          </Link>
          .
        </p>
      ) : (
        <WishList
          lines={lines}
          compendium={compendium}
          onToggle={(line) => run(editWish, { id: line.id, done: !line.done })}
          onEdit={setEditing}
          onRemove={(line) => run(removeWish, { id: line.id })}
        />
      )}

      {editing && <WishEditor wish={editing} onClose={() => setEditing(undefined)} />}
    </div>
  );
}

function TagSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: WishTag | '';
  onChange: (tag: WishTag | '') => void;
}) {
  return (
    <Field label="Tag" htmlFor={id}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as WishTag | '')}
        className={inputClass}
      >
        <option value="">No tag</option>
        {WISH_TAGS.map((tag) => (
          <option key={tag} value={tag}>
            {TAG_LABELS[tag]}
          </option>
        ))}
      </select>
    </Field>
  );
}

function entryOf(line: Wish) {
  const entry = line.entryId ? registry.entries.get(line.entryId) : undefined;
  const kind = entry && entryKind(entry);
  return kind ? { entry: entry as CatalogEntry, kind } : undefined;
}

const lineName = (line: Wish) =>
  line.text.trim() || entryOf(line)?.entry.name || line.entryId || 'Note';

/** Open lines first, then done ones; read-only when no handlers are given (party reader). */
export function WishList({
  lines,
  compendium,
  onToggle,
  onEdit,
  onRemove,
}: {
  lines: Wish[];
  compendium?: string;
  onToggle?: (line: Wish) => void;
  onEdit?: (line: Wish) => void;
  onRemove?: (line: Wish) => void;
}) {
  const sorted = [...lines.filter((line) => !line.done), ...lines.filter((line) => line.done)];
  return (
    <ul aria-label="Wishlist" className="flex flex-col gap-2">
      {sorted.map((line) => {
        const linked = entryOf(line);
        const name = lineName(line);
        return (
          <li
            key={line.id}
            className="flex min-w-0 items-start gap-2 rounded-card border border-border bg-surface p-2"
          >
            {onToggle ? (
              <input
                type="checkbox"
                checked={line.done ?? false}
                onChange={() => onToggle(line)}
                aria-label={`Done: ${name}`}
                className="m-3 size-5 shrink-0 accent-accent"
              />
            ) : (
              <span className="m-3 text-xs text-text-muted" aria-hidden>
                {line.done ? '✓' : '•'}
              </span>
            )}
            <div className="min-w-0 flex-1 py-2">
              {line.text.trim() && (
                <p
                  className={cx(
                    'text-sm wrap-anywhere',
                    line.done ? 'text-text-muted line-through' : 'text-text',
                  )}
                >
                  {line.text}
                </p>
              )}
              {line.entryId &&
                (linked && compendium ? (
                  <Link
                    to={`${compendium}?kind=${linked.kind}&entry=${encodeURIComponent(linked.entry.id)}&books=all`}
                    className="text-sm font-semibold text-accent underline wrap-anywhere"
                  >
                    {linked.entry.name}
                  </Link>
                ) : (
                  <span className="text-sm font-semibold wrap-anywhere">
                    {linked?.entry.name ?? line.entryId}
                  </span>
                ))}
              <p className="text-xs text-text-muted">
                {[
                  line.tag && TAG_LABELS[line.tag],
                  linked && KIND_NAMES[linked.kind],
                  line.entryId && !linked && 'No longer in the bundled data',
                  line.done && 'Done',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            {onEdit && (
              <button
                type="button"
                aria-label={`Edit ${name}`}
                onClick={() => onEdit(line)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn text-text-muted hover:bg-surface-2 hover:text-text"
              >
                <Edit2 size={16} aria-hidden />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => onRemove(line)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn text-text-muted hover:bg-surface-2 hover:text-text"
              >
                <Trash2 size={16} aria-hidden />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function WishEditor({ wish, onClose }: { wish: Wish; onClose: () => void }) {
  const { run } = useCommand();
  const [text, setText] = useState(wish.text);
  const [tag, setTag] = useState<WishTag | ''>(wish.tag ?? '');
  const empty = !text.trim() && !wish.entryId;

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (empty) return;
    const result = run(editWish, { id: wish.id, text: text.trim(), tag: tag || null });
    if (result.result !== 'blocked') onClose();
  };

  return (
    <Sheet
      open
      onOpenChange={(open) => !open && onClose()}
      title="Edit note"
      description="Change the text or tag of this wishlist line."
    >
      <form onSubmit={save} className="flex flex-col gap-4">
        <Field label="Note" htmlFor="wish-edit-text">
          <textarea
            id="wish-edit-text"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={inputClass}
          />
        </Field>
        <TagSelect id="wish-edit-tag" value={tag} onChange={setTag} />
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
            disabled={empty}
            className="min-h-11 rounded-btn bg-accent px-5 text-sm font-semibold text-bg disabled:opacity-50"
          >
            Save note
          </button>
        </div>
      </form>
    </Sheet>
  );
}

/** Party reader: the list without controls. */
export function WishlistView({ journal }: { journal: Journal }) {
  const lines = wishlistOf(journal);
  return lines.length === 0 ? (
    <p className="text-sm text-text-muted">Nothing on the wishlist.</p>
  ) : (
    <WishList lines={lines} />
  );
}
