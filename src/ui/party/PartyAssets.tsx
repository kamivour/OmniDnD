import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  canUndo,
  previewAssetChange,
  type AssetChange,
  type AssetHistoryEntry,
  type Vehicle,
} from '../../engine/party-assets';
import {
  campaignAssets,
  campaignDmIds,
  ensurePartyAssetsLoaded,
  queueAssetChange,
  usePartyAssets,
  type CampaignAssets,
} from '../../state/party-assets';
import { usePartyState } from '../../state/party-store';
import { autoSync, useAccountSession } from '../../sync/service';
import { inputClass } from '../components/fields';
import { HpBar } from '../components/HpBar';
import { Sheet } from '../components/Sheet';
import { parseWholeCount } from '../inventory/whole-count';

export const PARTY_ASSETS_ID = 'party-assets';
export const button = 'min-h-11 rounded-btn border border-border px-3 text-sm disabled:opacity-40';
const panel = 'flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-3';

export type AssetActions = {
  view: CampaignAssets;
  campaignId: string;
  userId: string;
  isDm: boolean;
  dmIds: ReadonlySet<string>;
  /** False when assets are locked and this account is not a DM. */
  canChange: boolean;
  /** What the change would do now, as the history would show it. */
  preview: (change: AssetChange) => AssetHistoryEntry;
  act: (change: AssetChange) => Promise<void>;
  /** Undo the character side of a change first; a reason when that fails. */
  beforeUndo?: (change: AssetChange) => string | undefined;
};

function useAssetActions(
  campaignId: string,
  userId: string,
  isDm: boolean,
  beforeUndo?: AssetActions['beforeUndo'],
): AssetActions {
  const state = usePartyAssets();
  const { members } = usePartyState();
  const dmIds = campaignDmIds(members, campaignId);
  // The local DM is a DM even before the member list arrives.
  if (isDm) dmIds.add(userId);
  const view = campaignAssets(state, campaignId, dmIds);
  return {
    view,
    campaignId,
    userId,
    isDm,
    dmIds,
    beforeUndo,
    canChange: isDm || !view.assets.locked,
    preview: (change) =>
      previewAssetChange(
        view.events,
        {
          id: 'preview',
          campaignId,
          authorId: userId,
          createdAt: new Date().toISOString(),
          change,
        },
        { dmIds },
      ),
    act: async (change) => {
      await queueAssetChange(campaignId, userId, change);
      void autoSync.syncNow();
    },
  };
}

function nameOf(members: ReturnType<typeof usePartyState>['members'], userId: string) {
  return members.find((member) => member.userId === userId)?.name || 'A player';
}

/** Shared vehicles, treasury and loot of a shared campaign (M60), with their history. */
export function PartyAssets({
  campaignId,
  isDm,
  extra,
  beforeUndo,
}: {
  campaignId: string;
  isDm: boolean;
  /** Treasury and loot panels (M60 T6). */
  extra?: (actions: AssetActions) => ReactNode;
  beforeUndo?: AssetActions['beforeUndo'];
}) {
  const { account } = useAccountSession();
  useEffect(() => {
    void ensurePartyAssetsLoaded();
  }, []);
  if (!account)
    return (
      <section id={PARTY_ASSETS_ID} aria-label="Party assets" className={panel}>
        <h2 className="font-display text-lg">Party assets</h2>
        <p className="text-sm text-text-muted">
          Sign in to see and change the party&apos;s boat, treasury and loot.
        </p>
      </section>
    );
  return (
    <AssetsBody
      campaignId={campaignId}
      userId={account.id}
      isDm={isDm}
      extra={extra}
      beforeUndo={beforeUndo}
    />
  );
}

function AssetsBody({
  campaignId,
  userId,
  isDm,
  extra,
  beforeUndo,
}: {
  campaignId: string;
  userId: string;
  isDm: boolean;
  extra?: (actions: AssetActions) => ReactNode;
  beforeUndo?: AssetActions['beforeUndo'];
}) {
  const actions = useAssetActions(campaignId, userId, isDm, beforeUndo);
  const { error } = usePartyAssets();
  const [adding, setAdding] = useState(false);
  const { view } = actions;
  const waiting = view.pendingIds.size;
  return (
    <section
      id={PARTY_ASSETS_ID}
      tabIndex={-1}
      aria-label="Party assets"
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-lg">Party assets</h2>
        <span className="rounded-full border border-border px-2 py-0.5 text-xs text-text-muted">
          {view.assets.locked ? 'Locked: only the DM changes them' : 'Open to all'}
        </span>
        <button
          type="button"
          disabled={!actions.canChange}
          onClick={() => setAdding(true)}
          className={`${button} text-accent`}
        >
          Add vehicle
        </button>
        {isDm && (
          <button
            type="button"
            aria-pressed={view.assets.locked}
            onClick={() => void actions.act({ kind: 'lock', locked: !view.assets.locked })}
            className={button}
          >
            {view.assets.locked ? 'Unlock for everyone' : 'Lock: only the DM changes'}
          </button>
        )}
      </div>
      {(waiting > 0 || error) && (
        <p role="status" className="text-sm text-text-muted">
          {waiting > 0 && `${waiting === 1 ? '1 change' : `${waiting} changes`} waiting to send. `}
          {error && <span className="text-warn">{error} </span>}
          <button
            type="button"
            onClick={() => void autoSync.syncNow()}
            className="min-h-11 text-accent underline"
          >
            Sync now
          </button>
        </p>
      )}
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          {view.assets.vehicles.length === 0 && (
            <p className={`${panel} text-sm text-text-muted`}>
              No vehicles yet. Add the party&apos;s boat, wagon or airship to track its HP.
            </p>
          )}
          {view.assets.vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} actions={actions} />
          ))}
          {extra?.(actions)}
        </div>
        <AssetHistory actions={actions} />
      </div>
      <Sheet open={adding} onOpenChange={setAdding} title="Add vehicle">
        <VehicleForm
          onCancel={() => setAdding(false)}
          onSubmit={async (stats) => {
            await actions.act({ kind: 'addVehicle', vehicleId: crypto.randomUUID(), ...stats });
            setAdding(false);
          }}
        />
      </Sheet>
    </section>
  );
}

type VehicleStats = Omit<Vehicle, 'id' | 'hp'>;

function VehicleForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: VehicleStats;
  onSubmit: (stats: VehicleStats) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const [text, setText] = useState({
    name: initial?.name ?? '',
    type: initial?.type ?? '',
    ac: initial ? String(initial.ac) : '',
    maxHp: initial ? String(initial.maxHp) : '',
    threshold: initial ? String(initial.threshold) : '0',
    speed: initial?.speed ?? '',
    crew: initial?.crew ?? '',
    note: initial?.note ?? '',
  });
  const ac = parseWholeCount(text.ac);
  const maxHp = parseWholeCount(text.maxHp);
  const threshold = parseWholeCount(text.threshold);
  const valid =
    text.name.trim() !== '' &&
    ac !== undefined &&
    ac <= 40 &&
    maxHp !== undefined &&
    maxHp > 0 &&
    threshold !== undefined;
  const field = (key: keyof typeof text, label: string, numeric = false) => (
    <div className="flex min-w-0 flex-col gap-1 text-sm">
      <label htmlFor={`${id}-${key}`}>{label}</label>
      <input
        id={`${id}-${key}`}
        value={text[key]}
        inputMode={numeric ? 'numeric' : undefined}
        maxLength={key === 'note' ? 500 : numeric ? 7 : 80}
        onChange={(event) => setText({ ...text, [key]: event.target.value })}
        className={inputClass}
      />
    </div>
  );
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        const stats: VehicleStats = { name: text.name.trim(), ac, maxHp, threshold };
        for (const key of ['type', 'speed', 'crew', 'note'] as const)
          if (text[key].trim()) stats[key] = text[key].trim();
        void onSubmit(stats);
      }}
    >
      {field('name', 'Name')}
      {field('type', 'Type (keelboat, wagon…)')}
      <div className="grid grid-cols-3 gap-2">
        {field('ac', 'AC', true)}
        {field('maxHp', 'Max HP', true)}
        {field('threshold', 'Damage threshold', true)}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {field('speed', 'Speed')}
        {field('crew', 'Crew')}
      </div>
      {field('note', 'Note (cargo, upgrades)')}
      <p className="text-xs text-text-muted">
        Damage below the threshold does nothing. Take the numbers from your DM.
      </p>
      <div className="flex gap-2">
        <button type="submit" disabled={!valid} className={`${button} font-semibold text-accent`}>
          {initial ? 'Save' : 'Add vehicle'}
        </button>
        <button type="button" onClick={onCancel} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function VehicleCard({ vehicle, actions }: { vehicle: Vehicle; actions: AssetActions }) {
  const [sheet, setSheet] = useState<'damage' | 'repair' | 'edit' | null>(null);
  const wrecked = vehicle.hp === 0;
  const stats = [
    ['AC', String(vehicle.ac)],
    ['Threshold', String(vehicle.threshold)],
    ...(vehicle.speed ? [['Speed', vehicle.speed]] : []),
    ...(vehicle.crew ? [['Crew', vehicle.crew]] : []),
  ];
  return (
    <article aria-label={vehicle.name} className={panel}>
      <h3 className="flex flex-wrap items-center gap-2 font-semibold wrap-anywhere">
        {vehicle.name}
        {vehicle.type && (
          <span className="text-sm font-normal text-text-muted">· {vehicle.type}</span>
        )}
        {wrecked && (
          <span className="rounded-full border border-border px-2 text-xs text-warn">Wrecked</span>
        )}
      </h3>
      <p className="text-sm">
        HP <strong className="tabular-nums">{vehicle.hp}</strong> / {vehicle.maxHp}
      </p>
      <HpBar current={vehicle.hp} max={vehicle.maxHp} />
      <dl className="grid grid-cols-4 gap-2 text-center text-sm">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {vehicle.note && <p className="text-sm text-text-muted wrap-anywhere">{vehicle.note}</p>}
      <div className="flex flex-wrap gap-2">
        {!wrecked && (
          <button
            type="button"
            disabled={!actions.canChange}
            onClick={() => setSheet('damage')}
            className={`${button} font-semibold text-accent`}
          >
            Damage
          </button>
        )}
        <button
          type="button"
          disabled={!actions.canChange || vehicle.hp === vehicle.maxHp}
          onClick={() => setSheet('repair')}
          className={button}
        >
          Repair
        </button>
        <button
          type="button"
          disabled={!actions.canChange}
          onClick={() => setSheet('edit')}
          className={button}
        >
          Change
        </button>
        {actions.isDm && (
          <button
            type="button"
            onClick={() => void actions.act({ kind: 'removeVehicle', vehicleId: vehicle.id })}
            className={`${button} text-warn`}
          >
            Remove
          </button>
        )}
      </div>
      <Sheet
        open={sheet === 'damage' || sheet === 'repair'}
        onOpenChange={(open) => !open && setSheet(null)}
        title={`${sheet === 'repair' ? 'Repair' : 'Damage'} ${vehicle.name}`}
      >
        {sheet && sheet !== 'edit' && (
          <HpChangeForm
            mode={sheet}
            vehicle={vehicle}
            actions={actions}
            onDone={() => setSheet(null)}
          />
        )}
      </Sheet>
      <Sheet
        open={sheet === 'edit'}
        onOpenChange={(open) => !open && setSheet(null)}
        title={`Change ${vehicle.name}`}
      >
        <VehicleForm
          initial={vehicle}
          onCancel={() => setSheet(null)}
          onSubmit={async (stats) => {
            await actions.act({
              kind: 'editVehicle',
              vehicleId: vehicle.id,
              ...stats,
              type: stats.type ?? '',
              speed: stats.speed ?? '',
              crew: stats.crew ?? '',
              note: stats.note ?? '',
            });
            setSheet(null);
          }}
        />
      </Sheet>
    </article>
  );
}

function HpChangeForm({
  mode,
  vehicle,
  actions,
  onDone,
}: {
  mode: 'damage' | 'repair';
  vehicle: Vehicle;
  actions: AssetActions;
  onDone: () => void;
}) {
  const id = useId();
  const [amount, setAmount] = useState('');
  const value = parseWholeCount(amount);
  const valid = value !== undefined && value > 0 && value <= 1_000_000;
  const change: AssetChange | undefined = valid
    ? mode === 'damage'
      ? { kind: 'damageVehicle', vehicleId: vehicle.id, amount: value }
      : { kind: 'repairVehicle', vehicleId: vehicle.id, amount: value }
    : undefined;
  const preview = change && actions.preview(change);
  const below = mode === 'damage' && valid && value < vehicle.threshold;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!change || preview?.status === 'rejected') return;
        void actions.act(change).then(onDone);
      }}
    >
      <div className="flex flex-col gap-1 text-sm">
        <label htmlFor={`${id}-amount`}>{mode === 'damage' ? 'Damage' : 'HP repaired'}</label>
        <input
          id={`${id}-amount`}
          inputMode="numeric"
          autoFocus
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className={`${inputClass.replace('w-full', '')} w-28`}
        />
      </div>
      <div role="status" aria-label="Before logging" className="min-h-6 text-sm">
        {preview &&
          (preview.status === 'rejected' ? (
            <p className="text-warn">{preview.reason}</p>
          ) : (
            <p className={below ? 'text-warn' : ''}>{preview.text}</p>
          ))}
        {below && (
          <p className="text-xs text-text-muted">
            At {vehicle.threshold} or more it takes all of it.
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!change || preview?.status === 'rejected'}
          className={`${button} font-semibold text-accent`}
        >
          {below ? 'Log anyway' : mode === 'damage' ? 'Log damage' : 'Log repair'}
        </button>
        <button type="button" onClick={onDone} className={button}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const SHOWN = 30;

function AssetHistory({ actions }: { actions: AssetActions }) {
  const { members } = usePartyState();
  const { view, userId } = actions;
  const ctx = { dmIds: actions.dmIds };
  const [error, setError] = useState('');
  const entries = [...view.history].reverse().slice(0, SHOWN);
  return (
    <section aria-label="Asset history" className={panel}>
      <h3 className="font-semibold">History</h3>
      {entries.length === 0 ? (
        <p className="text-sm text-text-muted">Changes to the party&apos;s assets show here.</p>
      ) : (
        <ul className="flex flex-col">
          {entries.map((entry) => {
            const who =
              entry.event.authorId === userId ? 'You' : nameOf(members, entry.event.authorId);
            const undoable =
              actions.canChange &&
              !view.pendingIds.has(entry.event.id) &&
              canUndo(view.history, entry, userId, ctx);
            return (
              <li
                key={entry.event.id}
                className="flex flex-wrap items-center gap-2 border-t border-border py-2 first:border-t-0"
              >
                <p
                  className={`min-w-0 flex-1 basis-48 text-sm wrap-anywhere ${entry.status === 'applied' ? '' : 'text-text-muted'}`}
                >
                  <span className={entry.status === 'undone' ? 'line-through' : ''}>
                    {who}: {entry.text}
                  </span>
                  <span className="block text-xs text-text-muted">
                    {view.pendingIds.has(entry.event.id)
                      ? 'Waiting to send'
                      : new Date(entry.event.createdAt).toLocaleString()}
                    {entry.status === 'undone' && ' · undone'}
                    {entry.status === 'rejected' && ` · not applied: ${entry.reason}`}
                  </span>
                </p>
                {undoable && (
                  <button
                    type="button"
                    aria-label={`Undo: ${entry.text}`}
                    onClick={() => {
                      // A coin move by my own character gives the purse back first.
                      const failed =
                        entry.event.authorId === userId
                          ? actions.beforeUndo?.(entry.event.change)
                          : undefined;
                      setError(failed ?? '');
                      if (!failed) void actions.act({ kind: 'undo', eventId: entry.event.id });
                    }}
                    className={button}
                  >
                    Undo
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="text-sm text-warn">Not undone: {error}</p>}
      <p className="text-xs text-text-muted">
        {actions.isDm
          ? 'As DM you can undo any change that nothing later depends on.'
          : 'You can undo your own last change.'}
      </p>
    </section>
  );
}
