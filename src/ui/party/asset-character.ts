import { adjustCurrency, type Command } from '../../engine/commands';
import type { AssetChange } from '../../engine/party-assets';
import { characterStore } from '../../state/character-store';

/** Runs a character command and returns why it failed, or undefined when it was applied. */
export function runOn<P>(characterId: string, command: Command<P>, payload: P): string | undefined {
  const result = characterStore.getState().dispatch(characterId, command, payload);
  return result.result === 'ok' ? undefined : result.reasons.join('; ') || 'Not applied';
}

/** Undo the purse side of a treasury change made on this device's character. */
export function reverseTreasuryOnCharacter(change: AssetChange): string | undefined {
  if (change.kind !== 'treasury' || !change.characterId) return undefined;
  const record = characterStore.getState().characters[change.characterId];
  if (!record || record.build.partyOwner) return undefined;
  return runOn(change.characterId, adjustCurrency, {
    unit: change.unit,
    amount: change.amount,
    operation: change.direction === 'in' ? 'add' : 'spend',
  });
}
