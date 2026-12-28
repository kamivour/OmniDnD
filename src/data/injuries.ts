import type { AddEffectPayload } from '../engine/commands/effects';

export interface Injury {
  /** d20 results that give this injury. */
  roll: [min: number, max: number];
  /** What gets recorded. The note holds everything the player applies by hand. */
  effect: Pick<AddEffectPayload, 'name' | 'modifiers' | 'skillRolls'> & { note: string };
}

/**
 * Lingering injuries, an optional 2014 DMG rule, in our own words. Only changes that always apply
 * are computed; anything that depends on the situation stays a note (D310).
 */
export const INJURIES: Injury[] = [
  {
    roll: [1, 1],
    effect: {
      name: 'Lost eye',
      note: 'Disadvantage on ranged attacks and on Perception checks that need sight. Losing both eyes leaves you blinded. Heals with: Regenerate or similar magic.',
    },
  },
  {
    roll: [2, 2],
    effect: {
      name: 'Lost arm or hand',
      note: 'You can hold one object at a time and nothing that needs two hands. Heals with: Regenerate or similar magic.',
    },
  },
  {
    roll: [3, 3],
    effect: {
      name: 'Lost foot or leg',
      note: 'Halve your walking speed; you need a cane, crutch or prosthesis to move. You fall prone after a Dash. Disadvantage on Dexterity checks to balance. Heals with: Regenerate or similar magic.',
    },
  },
  {
    roll: [4, 4],
    effect: {
      name: 'Limp',
      modifiers: [{ target: 'speed', value: -5 }],
      note: 'After a Dash, make a DC 10 Dexterity save or fall prone. Heals with: any magical healing.',
    },
  },
  {
    roll: [5, 7],
    effect: {
      name: 'Internal injury',
      note: 'When you try to take an action in combat, make a DC 15 Constitution save. Failure: you lose the action and your reactions until your next turn starts. Heals with: any magical healing, or ten days of only resting.',
    },
  },
  {
    roll: [8, 10],
    effect: {
      name: 'Broken ribs',
      note: 'When you try to take an action in combat, make a DC 10 Constitution save. Failure: you lose the action and your reactions until your next turn starts. Heals with: any magical healing, or ten days of only resting.',
    },
  },
  {
    roll: [11, 13],
    effect: {
      name: 'Horrible scar',
      skillRolls: { persuasion: 'disadvantage', intimidation: 'advantage' },
      note: 'It cannot easily be hidden. Heals with: healing magic of 6th level or higher, such as Heal or Regenerate.',
    },
  },
  {
    roll: [14, 16],
    effect: {
      name: 'Festering wound',
      note: 'Your max HP drops by 1 for every 24 hours it lasts; at 0 you die. Heals with: any magical healing, or ten successful DC 15 Medicine checks, one per 24 hours.',
    },
  },
  {
    roll: [17, 20],
    effect: {
      name: 'Minor scar',
      note: 'No penalty. Heals with: healing magic of 6th level or higher, such as Heal or Regenerate.',
    },
  },
];
