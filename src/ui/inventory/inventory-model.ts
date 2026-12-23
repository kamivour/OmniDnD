import type { CharacterState } from '../../engine/calc/sheet';
import { itemBonusState, type ItemBonusState } from '../../engine/calc/item-bonuses';
import { baseChoices, ownedItemDef } from '../../engine/calc/magic-equipment';
import type { ItemUseCost } from '../../engine/calc/item-use';
import { characterRegistry, type Registry } from '../../engine/registry';
import { itemBonusTexts } from './item-bonus-model';
import type { ItemCharges, ItemDef, ItemUse } from '../../engine/schema';

export interface InventoryItem {
  instanceId: string;
  def: ItemDef;
  notes?: string;
  quantity: number;
  equipped: boolean;
  attuned: boolean;
  /** Current charges, capped at the catalogue maximum when the item defines one. */
  charges?: number;
  rechargePending?: boolean;
  locationNote?: string;
  /** What the item adds to the sheet and whether it does so now. */
  bonuses?: { texts: string[]; state: ItemBonusState };
  /** Weapons or armor a magic item can be made from, when the player has to pick one. */
  baseChoices?: ItemDef[];
}

export interface InventoryGroup {
  id: string;
  name: string;
  notice?: string;
  items: InventoryItem[];
}

type InventoryState = Pick<CharacterState, 'build' | 'live'>;
type OwnedItem = InventoryState['build']['items'][number];
type ResolvedItem = { owned: OwnedItem; item: InventoryItem };

function resolveItem(owned: OwnedItem, state: InventoryState, registry: Registry): InventoryItem {
  const live = state.live.items[owned.instanceId];
  const own = characterRegistry(registry, state.build);
  const def = ownedItemDef(owned, own);
  const choices = baseChoices(own.get('item', owned.itemId), own);
  const charges = def.charges
    ? Math.min(live?.charges ?? def.charges.max, def.charges.max)
    : live?.charges;
  return {
    instanceId: owned.instanceId,
    def,
    ...(owned.notes === undefined ? {} : { notes: owned.notes }),
    quantity: live?.qty ?? 0,
    equipped: live?.equipped ?? false,
    attuned: live?.attuned ?? false,
    ...(charges === undefined ? {} : { charges }),
    ...(live?.rechargePending && { rechargePending: true }),
    ...(def.bonuses && {
      bonuses: { texts: itemBonusTexts(def, own), state: itemBonusState(def, live) },
    }),
    ...(choices.length > 0 && { baseChoices: choices }),
  };
}

export const BONUS_STATE_LABELS: Record<ItemBonusState, string> = {
  active: 'Active',
  'none-left': 'None left',
  'needs-equip': 'Needs equip',
  'needs-attunement': 'Needs attunement',
};

/** Quantity with the custom unit when one is recorded, for example "40 × liter of water". */
export function itemCountText(quantity: number, def: Pick<ItemDef, 'unit'>): string {
  return def.unit ? `${quantity} × ${def.unit}` : String(quantity);
}

/** Resolve current item fields without rebuilding container groups for each live control. */
export function inventoryItem(
  state: InventoryState,
  registry: Registry,
  instanceId: string,
): InventoryItem | undefined {
  const owned = state.build.items.find((entry) => entry.instanceId === instanceId);
  return owned ? resolveItem(owned, state, registry) : undefined;
}

/** Presentation only: keep recorded quantities, flags, notes and immediate container links. */
export function inventoryGroups(
  state: InventoryState,
  registry: Registry,
  { includeNotes = true }: { includeNotes?: boolean } = {},
): InventoryGroup[] {
  const entries: ResolvedItem[] = state.build.items.map((owned) => ({
    owned,
    item: resolveItem(owned, state, registry),
  }));
  const byId = new Map(entries.map((entry) => [entry.owned.instanceId, entry]));
  const containers = entries.filter(({ item }) => item.def.category === 'container');
  const baseName = ({ owned, item }: ResolvedItem) =>
    [item.def.name, includeNotes && owned.notes?.trim()].filter(Boolean).join(' · ');
  const nameCounts = new Map<string, number>();
  for (const container of containers) {
    const name = baseName(container);
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  }
  const nameOrder = new Map<string, number>();
  const names = new Map(
    containers.map((container) => {
      const base = baseName(container);
      const ordinal = (nameOrder.get(base) ?? 0) + 1;
      nameOrder.set(base, ordinal);
      return [
        container.owned.instanceId,
        nameCounts.get(base) === 1 ? base : `${base} (${ordinal})`,
      ];
    }),
  );
  const carried: InventoryGroup = { id: 'carried', name: 'Carried', items: [] };
  const review: InventoryGroup = {
    id: 'review-container-links',
    name: 'Review container links',
    notice: 'Container links stay as recorded until you review them.',
    items: [],
  };
  const grouped = new Map<string, InventoryGroup>();

  for (const entry of entries) {
    const path: ResolvedItem[] = [];
    const visited = new Set([entry.owned.instanceId]);
    let current = entry;
    let locationNote: string | undefined;
    while (current.owned.container) {
      const parentId = current.owned.container;
      if (parentId === current.owned.instanceId) {
        locationNote = 'The recorded container path includes an item containing itself.';
        break;
      }
      if (visited.has(parentId)) {
        locationNote = 'The recorded container path is circular.';
        break;
      }
      const parent = byId.get(parentId);
      if (!parent) {
        locationNote = 'The recorded container path includes a missing container.';
        break;
      }
      if (parent.item.def.category !== 'container') {
        locationNote = 'The recorded container path includes an item that is not a container.';
        break;
      }
      visited.add(parentId);
      path.push(parent);
      current = parent;
    }

    if (locationNote) {
      review.items.push({ ...entry.item, locationNote });
    } else if (path.length === 0) {
      carried.items.push(entry.item);
    } else {
      const parentId = path[0]!.owned.instanceId;
      let group = grouped.get(parentId);
      if (!group) {
        group = {
          id: `container:${parentId}`,
          name: [...path]
            .reverse()
            .map(({ owned }) => names.get(owned.instanceId))
            .join(' › '),
          ...(path.some(({ item }) => item.quantity === 0)
            ? {
                notice:
                  'A container in this path has quantity 0. Its contents stay listed as recorded.',
              }
            : {}),
          items: [],
        };
        grouped.set(parentId, group);
      }
      group.items.push(entry.item);
    }
  }

  return [
    ...(carried.items.length ? [carried] : []),
    ...containers.flatMap(({ owned }) => {
      const group = grouped.get(owned.instanceId);
      return group ? [group] : [];
    }),
    ...(review.items.length ? [review] : []),
  ];
}

/** "Regains 1d6 + 1 at dawn" in plain words for the card and controls. */
export function regainText({ recharge, regain }: ItemCharges): string {
  if (recharge === 'none' || regain === undefined) return 'Does not recharge';
  const when = { dawn: 'at dawn', short: 'on a short or long rest', long: 'on a long rest' }[
    recharge
  ];
  const amount =
    regain === 'all' ? 'all charges' : `${regain.dice}${regain.bonus ? ` + ${regain.bonus}` : ''}`;
  return `Regains ${amount} ${when}`;
}

/** "Action to use or give · regains 2d4 + 2 HP": the 2014 cost of using one item. */
export function itemUseText(
  { activation, attack, healing }: ItemUse,
  useCost: ItemUseCost = activation,
): string {
  const cost = {
    action: attack ? 'Action to throw; resolve the attack at the table' : 'Action to use or give',
    bonus: 'Bonus action to drink · action to give',
    special: 'Takes the time its own rule states',
    none: 'No action of its own',
  }[useCost];
  return healing
    ? `${cost} · regains ${healing.dice}${healing.bonus ? ` + ${healing.bonus}` : ''} HP`
    : cost;
}

/** Items you still hold that can be used up, in inventory order. */
export function usableItems(state: InventoryState, registry: Registry): InventoryItem[] {
  return inventoryGroups(state, registry)
    .flatMap((group) => group.items)
    .filter((item) => item.def.use !== undefined && item.quantity > 0);
}
