import type { Chapter } from './model';

/** Every tutorial chapter. A new screen adds its tips here (see AGENTS.md). */
export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    tip: false,
    steps: [
      {
        id: 'intro',
        title: 'Welcome to OmniDnD',
        body: 'This app keeps track of your character. You and your DM decide what happens; the app never rules for you.',
      },
      {
        id: 'campaigns',
        target: 'campaigns',
        title: 'Campaigns',
        body: 'Each campaign groups its characters and house rules. Everything is saved on this device.',
      },
      {
        id: 'new-campaign',
        target: 'new-campaign',
        title: 'Start a campaign',
        body: 'Name it, pick the rules options, and you are ready for characters.',
      },
      {
        id: 'new-character',
        target: 'new-character',
        title: 'Add a character',
        body: 'Pick your choices; the app works out the numbers. To bring in a character file, use Import character on the Campaigns page.',
      },
      {
        id: 'find',
        target: 'find',
        title: 'Find anything',
        body: 'Search for a screen, rule, spell or tool. Shortcut: Ctrl+K or the / key.',
      },
      {
        id: 'account',
        target: 'account-card',
        title: 'Sign in or create an account',
        body: 'Optional. Where this app offers accounts, the card on this page keeps your campaigns in step across devices. You can also use Settings later.',
      },
      {
        id: 'settings',
        target: 'settings',
        title: 'Settings',
        body: 'Theme, backups, the optional account for syncing devices, and this tutorial.',
      },
      {
        id: 'replay',
        title: 'Replay any time',
        body: 'You can see this tour again from Settings → Tutorial. Have fun at the table.',
      },
    ],
  },
  {
    id: 'character',
    title: 'Your character',
    tip: false,
    steps: [
      {
        id: 'hud',
        target: 'hud',
        title: 'Your numbers',
        body: 'Hit points, armor class, spell slots and conditions stay at the top of every screen. Tap one to change it.',
      },
      {
        id: 'nav',
        target: 'nav',
        title: 'The menus',
        body: 'Sheet for your full character, Spells for casting, Inventory for gear, Combat for turns and attacks. More holds Features, Companions, Journal, Reference and rests.',
      },
      {
        id: 'todo',
        target: 'todo',
        title: 'To do',
        body: 'When a choice is waiting for you or your DM, this badge counts it. It appears only when something is open.',
      },
      {
        id: 'history',
        target: 'history',
        title: 'History and Undo',
        body: 'Every change is logged here. Made a mistake? Undo takes back the last one.',
      },
      {
        id: 'sheet-edit',
        target: 'sheet-edit',
        title: 'Fix any number',
        body: 'Open Sheet and tap Edit to correct a score, a class level or anything else you entered.',
      },
    ],
  },
  {
    id: 'combat',
    title: 'Combat tips',
    tip: true,
    steps: [
      {
        id: 'status',
        target: 'combat-status',
        title: 'Start combat',
        body: 'Start combat to track rounds and turns. Your DM runs the fight; you tell the app what happened.',
      },
      {
        id: 'economy',
        target: 'combat-economy',
        title: 'Your turn',
        body: 'Action, bonus action, reaction and movement show here once combat starts. Using one marks it spent.',
      },
      {
        id: 'options',
        target: 'combat-options',
        title: 'Act',
        body: 'Pick an action tab. You enter the hit, the damage and the saves your DM calls; the app never decides them.',
      },
    ],
  },
  {
    id: 'spells',
    title: 'Spell tips',
    tip: true,
    steps: [
      {
        id: 'header',
        target: 'spells-header',
        title: 'Slots',
        body: 'Your spell slots are here. Casting a leveled spell spends one.',
      },
      {
        id: 'filters',
        target: 'spell-filters',
        title: 'Find and cast',
        body: 'Search or filter your spells. Tap a name to read it, and use Cast to spend the slot.',
      },
      {
        id: 'manage',
        target: 'spells-manage',
        title: 'Manage spells',
        body: 'Learn, prepare or swap spells here. Choices you skipped wait as Pending buttons below.',
      },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory tips',
    tip: true,
    steps: [
      {
        id: 'header',
        target: 'inventory-header',
        title: 'Your gear',
        body: 'Add items, create your own, and tap one to equip it, attune to it or edit it. Currency lives here too.',
      },
    ],
  },
  {
    id: 'party',
    title: 'Party tips',
    tip: true,
    steps: [
      {
        id: 'header',
        target: 'party-header',
        title: 'Your party',
        body: 'Every player character in this campaign, with the numbers a table asks for. Anything a player changes shows here after their next sync.',
      },
      {
        id: 'card',
        target: 'party-card',
        title: 'View only',
        body: 'Open a card to look at the full sheet. Only its player changes it; use Duplicate to play with a copy.',
      },
    ],
  },
  {
    id: 'party-dm',
    title: 'DM overview tips',
    tip: true,
    steps: [
      {
        id: 'table',
        target: 'party-table',
        title: 'Your whole party',
        body: 'One row per player character. Tap a column title to sort. Rows update after each player syncs; you only look, never edit.',
      },
      {
        id: 'columns',
        target: 'party-columns',
        title: 'Pick columns',
        body: 'Show saves, passive Insight, languages, death saves and more. Your choice is kept on this device.',
      },
    ],
  },
];
