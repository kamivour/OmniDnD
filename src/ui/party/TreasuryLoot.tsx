import { useId, useState } from 'react';
import { useStore } from 'zustand';
import { registry } from '../../data/registry';
import { CURRENCY_UNITS, currencyTotals, type CurrencyUnit } from '../../engine/calc/currency';
import { addInventoryItem, adjustCurrency } from '../../engine/commands';
import { runOn } from './asset-character';
import type { AssetChange, Loot } from '../../engine/party-assets';
import { characterStore } from '../../state/character-store';
import { inputClass } from '../components/fields';
import { Sheet } from '../components/Sheet';
import { parseWholeCount } from '../inventory/whole-count';
import { button, type AssetActions } from './PartyAssets';

const panel = 'flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-3';

/** Characters this account plays in the campaign: the purses and bags assets pair with. */
function useOwnCharacters(campaignId: string) {
  const characters = useStore(characterStore, (state) => state.characters);
  return Object.values(characters)
    .filter(
      (r) => r.build.campaignId === campaignId && !r.build.partyOwner && r.build.playedBy !== 'dm',
    )
    .map((r) => ({ id: r.build.id, name: r.build.name, currency: r.live.currency }));
}

export function TreasuryAndLoot({ actions }: { actions: AssetActions }) {
  return (
    <>
      <Treasury actions={actions} />
      <LootPanel actions={actions} />
    </>
  );
}

type CoinMove = 'in' | 'out' | 'dm-in' | 'dm-out';

const MOVE_TITLE: Record<CoinMove, string> = {
  in: 'Put coins in the treasury',
  out: 'Take coins from the treasury',
  'dm-in': 'Add coins to the treasury',
  'dm-out': 'Remove coins from the treasury',
};

function Treasury({ actions }: { actions: AssetActions }) {
  const [move, setMove] = useState<CoinMove | null>(null);
  const own = useOwnCharacters(actions.campaignId);
  const coins = actions.view.assets.treasury;
  return (
    <section aria-label="Treasury" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Treasury</h3>
        <span className="text-sm text-text-muted">Total {currencyTotals(coins).gold} gp</span>
      </div>
      <dl className="grid grid-cols-5 gap-2 text-center text-sm">
        {CURRENCY_UNITS.map((unit) => (
          <div key={unit} className="min-w-0">
            <dt className="text-xs text-text-muted">{unit}</dt>
            <dd className="tabular-nums wrap-anywhere">{coins[unit]}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2">
        {own.length > 0 && (
          <>
            <button
              type="button"
              disabled={!actions.canChange}
              onClick={() => setMove('in')}
              className={button}
            >
              Put in
            </button>
            <button
              type="button"
              disabled={!actions.canChange}
              onClick={() => setMove('out')}
              className={button}
            >
              Take out
            </button>
          </>
        )}
        {actions.isDm && (
          <>
            <button type="button" onClick={() => setMove('dm-in')} className={button}>
              Add coins
            </button>
            <button type="button" onClick={() => setMove('dm-out')} className={button}>
              Remove coins
            </button>
          </>
        )}
      </div>
      {own.length === 0 && !actions.isDm && (
        <p className="text-xs text-text-muted">Bring a character to this campaign to move coins.</p>
      )}
      <Sheet
        open={move !== null}
        onOpenChange={(open) => !open && setMove(null)}
        title={move ? MOVE_TITLE[move] : ''}
      >
        {move && <CoinForm move={move} own={own} actions={actions} onDone={() => setMove(null)} />}
      </Sheet>
    </section>
  );
}

function CoinForm({
  move,
  own,
  actions,
  onDone,
}: {
  move: CoinMove;
  own: ReturnType<typeof useOwnCharacters>;
  actions: AssetActions;
  onDone: () => void;
}) {
  const id = useId();
  const withCharacter = move === 'in' || move === 'out';
  const [characterId, setCharacterId] = useState(own[0]?.id ?? '');
  const [unit, setUnit] = useState<CurrencyUnit>('gp');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const value = parseWholeCount(amount);
  const character = own.find((c) => c.id === characterId);
  const valid =
    value !== undefined && value > 0 && value <= 1_000_000 && (!withCharacter || !!character);
  const change: AssetChange | undefined = valid
    ? {
        kind: 'treasury',
        direction: move === 'in' || move === 'dm-in' ? 'in' : 'out',
        unit,
        amount: value,
        ...(withCharacter && character
          ? { characterId: character.id, characterName: character.name }
          : {}),
      }
    : undefined;
  const preview = change && actions.preview(change);
  const purseShort = move === 'in' && character && valid && character.currency[unit] < value;
  const problem =
    preview?.status === 'rejected'
      ? preview.reason
      : purseShort
        ? `${character.name} has only ${character.currency[unit]} ${unit}`
        : '';
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!change || problem) return;
        if (withCharacter && character) {
          // The purse changes first, through the character's own logged command.
          const failed = runOn(character.id, adjustCurrency, {
            unit,
            amount: value!,
            operation: move === 'in' ? 'spend' : 'add',
          });
          if (failed) {
            setError(failed);
            return;
          }
        }
        void actions.act(change).then(onDone);
      }}
    >
      {withCharacter && (
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-character`}>{move === 'in' ? 'From' : 'To'}</label>
          <select
            id={`${id}-character`}
            value={characterId}
            onChange={(event) => setCharacterId(event.target.value)}
            className={inputClass}
          >
            {own.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-amount`}>Amount</label>
          <input
            id={`${id}-amount`}
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={`${inputClass.replace('w-full', '')} w-28`}
          />
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-unit`}>Coin</label>
          <select
            id={`${id}-unit`}
            value={unit}
            onChange={(event) => setUnit(event.target.value as CurrencyUnit)}
            className={inputClass.replace('w-full', '')}
          >
            {CURRENCY_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p role="status" aria-label="Before moving" className="min-h-6 text-sm">
        {problem ? <span className="text-warn">{problem}</span> : preview?.text}
      </p>
      {error && <p className="text-sm text-warn">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!change || !!problem}
          className={`${button} font-semibold text-accent`}
        >
          {move === 'in'
            ? 'Put in'
            : move === 'out'
              ? 'Take out'
              : move === 'dm-in'
                ? 'Add coins'
                : 'Remove coins'}
        </button>
        <button type="button" onClick={onDone} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const itemNames = () => {
  const byName = new Map<string, string>();
  for (const entry of registry.entries.values())
    if (entry.kind === 'item') byName.set(entry.name.toLowerCase(), entry.id);
  return byName;
};

function LootPanel({ actions }: { actions: AssetActions }) {
  const [adding, setAdding] = useState(false);
  const [claiming, setClaiming] = useState<Loot | null>(null);
  const own = useOwnCharacters(actions.campaignId);
  const loot = actions.view.assets.loot;
  return (
    <section aria-label="Loot" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Loot</h3>
        <button
          type="button"
          disabled={!actions.canChange}
          onClick={() => setAdding(true)}
          className={`${button} text-accent`}
        >
          Add loot
        </button>
      </div>
      {loot.length === 0 ? (
        <p className="text-sm text-text-muted">Items nobody has claimed yet show here.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {loot.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-2">
              <p
                className={`min-w-0 flex-1 basis-40 text-sm wrap-anywhere ${entry.claimedBy ? 'text-text-muted' : ''}`}
              >
                {entry.name}
                {entry.qty > 1 && ` ×${entry.qty}`}
                {entry.claimedBy && ` · claimed by ${entry.claimedBy.characterName}`}
                {entry.note && <span className="block text-xs text-text-muted">{entry.note}</span>}
              </p>
              {!entry.claimedBy && own.length > 0 && (
                <button
                  type="button"
                  disabled={!actions.canChange}
                  aria-label={`Claim ${entry.name}`}
                  onClick={() => setClaiming(entry)}
                  className={button}
                >
                  Claim
                </button>
              )}
              {entry.claimedBy && own.some((c) => c.id === entry.claimedBy!.characterId) && (
                <button
                  type="button"
                  disabled={!actions.canChange}
                  aria-label={`Return ${entry.name}`}
                  onClick={() => void actions.act({ kind: 'returnLoot', lootId: entry.id })}
                  className={button}
                >
                  Return
                </button>
              )}
              {actions.isDm && !entry.claimedBy && (
                <button
                  type="button"
                  aria-label={`Remove ${entry.name}`}
                  onClick={() => void actions.act({ kind: 'removeLoot', lootId: entry.id })}
                  className={`${button} text-warn`}
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-text-muted">
        Claiming a catalogue item adds it to your inventory. Returning it, or undoing the claim,
        does not take it out: remove it on Inventory yourself.
      </p>
      <Sheet open={adding} onOpenChange={setAdding} title="Add loot">
        <LootForm actions={actions} onDone={() => setAdding(false)} />
      </Sheet>
      <Sheet
        open={claiming !== null}
        onOpenChange={(open) => !open && setClaiming(null)}
        title={claiming ? `Claim ${claiming.name}` : ''}
      >
        {claiming && (
          <ClaimForm loot={claiming} own={own} actions={actions} onDone={() => setClaiming(null)} />
        )}
      </Sheet>
    </section>
  );
}

function LootForm({ actions, onDone }: { actions: AssetActions; onDone: () => void }) {
  const id = useId();
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [note, setNote] = useState('');
  const count = parseWholeCount(qty);
  const valid = name.trim() !== '' && count !== undefined && count > 0 && count <= 1_000_000;
  const itemId = itemNames().get(name.trim().toLowerCase());
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        void actions
          .act({
            kind: 'addLoot',
            lootId: crypto.randomUUID(),
            name: name.trim(),
            qty: count,
            ...(itemId ? { itemId } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          })
          .then(onDone);
      }}
    >
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-name`}>Item</label>
        <input
          id={`${id}-name`}
          list={`${id}-items`}
          value={name}
          maxLength={80}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
        <datalist id={`${id}-items`}>
          {[...registry.entries.values()]
            .filter((entry) => entry.kind === 'item')
            .map((entry) => (
              <option key={entry.id} value={entry.name} />
            ))}
        </datalist>
        <span className="text-xs text-text-muted">
          {itemId
            ? 'Catalogue item: a claim adds it to the inventory.'
            : 'Any name. A catalogue name lets a claim add it to the inventory.'}
        </span>
      </div>
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-qty`}>Quantity</label>
        <input
          id={`${id}-qty`}
          inputMode="numeric"
          value={qty}
          onChange={(event) => setQty(event.target.value)}
          className={`${inputClass.replace('w-full', '')} w-28`}
        />
      </div>
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-note`}>Note (value, where it was found)</label>
        <input
          id={`${id}-note`}
          value={note}
          maxLength={500}
          onChange={(event) => setNote(event.target.value)}
          className={inputClass}
        />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={!valid} className={`${button} font-semibold text-accent`}>
          Add loot
        </button>
        <button type="button" onClick={onDone} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ClaimForm({
  loot,
  own,
  actions,
  onDone,
}: {
  loot: Loot;
  own: ReturnType<typeof useOwnCharacters>;
  actions: AssetActions;
  onDone: () => void;
}) {
  const id = useId();
  const [characterId, setCharacterId] = useState(own[0]?.id ?? '');
  const [error, setError] = useState('');
  const character = own.find((c) => c.id === characterId);
  const change: AssetChange | undefined = character && {
    kind: 'claimLoot',
    lootId: loot.id,
    characterId: character.id,
    characterName: character.name,
  };
  const preview = change && actions.preview(change);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!change || !character || preview?.status === 'rejected') return;
        if (loot.itemId) {
          const failed = runOn(character.id, addInventoryItem, {
            instanceId: crypto.randomUUID(),
            itemId: loot.itemId,
            quantity: loot.qty,
            notes: 'From party loot',
          });
          if (failed) {
            setError(failed);
            return;
          }
        }
        void actions.act(change).then(onDone);
      }}
    >
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-character`}>For</label>
        <select
          id={`${id}-character`}
          value={characterId}
          onChange={(event) => setCharacterId(event.target.value)}
          className={inputClass}
        >
          {own.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-text-muted">
        {loot.itemId
          ? `${loot.name}${loot.qty > 1 ? ` ×${loot.qty}` : ''} goes into the inventory.`
          : 'Not a catalogue item: add it on Inventory yourself if you keep it.'}
      </p>
      {preview?.status === 'rejected' && <p className="text-sm text-warn">{preview.reason}</p>}
      {error && <p className="text-sm text-warn">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!change || preview?.status === 'rejected'}
          className={`${button} font-semibold text-accent`}
        >
          Claim
        </button>
        <button type="button" onClick={onDone} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}
