/**
 * Theme registry (docs/PLAN.md M39). Colours live in CSS: tokens.css for Dark and one file per
 * other theme in ./themes/. This list holds what the picker, Find and the tests need.
 */

export type ThemeGroup = 'basic' | 'glass' | 'planes' | 'places' | 'light' | 'garden';

export const THEME_GROUPS: readonly { id: ThemeGroup; label: string }[] = [
  { id: 'basic', label: 'Basic' },
  { id: 'glass', label: 'Glass and water' },
  { id: 'planes', label: 'Planes of existence' },
  { id: 'places', label: 'Places' },
  { id: 'light', label: 'Light' },
  { id: 'garden', label: 'Garden' },
];

/** Moving background behind the app, only at the full effect level. */
export type AmbientEffect =
  | 'blobs'
  | 'caustics'
  | 'embers'
  | 'ash'
  | 'motes'
  | 'wisps'
  | 'stars'
  | 'gears'
  | 'snow'
  | 'spores'
  | 'mist'
  | 'rays';

/** Decoration pieces over the background (ThemeDecor), at the full effect level. */
export type DriftEffect =
  | 'petals'
  | 'sparkles'
  | 'bats'
  | 'fireflies'
  | 'flakes'
  | 'sparks'
  | 'cinders'
  | 'feathers'
  | 'motes'
  | 'meteors'
  | 'glints'
  | 'bokeh';

export interface ThemeInfo {
  id: string;
  name: string;
  /** One line for the picker. */
  hint: string;
  group: ThemeGroup;
  scheme: 'dark' | 'light';
  /** The title has its own effect (static on phones, animated on desktops). */
  title?: boolean;
  ambient?: AmbientEffect;
  /** Press feedback: a water ripple, or a glass sheen that follows the pointer. */
  press?: 'ripple' | 'sheen';
  /**
   * Pieces drifting over the background at the full effect level, drawn by the theme's CSS
   * (src/ui/theme/decor). Side-frame art is listed in src/ui/theme/decor/frames.ts.
   */
  drift?: DriftEffect;
  /** Extra words for Find. */
  synonyms: readonly string[];
  /** Kept in code but left out of the picker and Find until it is reworked. */
  hidden?: boolean;
}

export const THEMES = [
  {
    id: 'dark',
    name: 'Dark',
    hint: 'Deep blue with gold.',
    group: 'basic',
    scheme: 'dark',
    synonyms: ['dark mode', 'night', 'default'],
  },
  {
    id: 'parchment',
    name: 'Parchment',
    hint: 'Soft light paper for bright rooms.',
    group: 'basic',
    scheme: 'light',
    synonyms: ['light mode', 'paper', 'day'],
  },
  {
    id: 'midnight',
    name: 'Midnight',
    hint: 'True black with bright system colours.',
    group: 'basic',
    scheme: 'dark',
    synonyms: ['ios', 'iphone', 'oled', 'black', 'amoled', 'modern'],
  },
  {
    id: 'prism',
    hidden: true,
    name: 'Prism',
    hint: 'Frosted glass over soft colour light.',
    group: 'glass',
    scheme: 'dark',
    title: true,
    ambient: 'blobs',
    press: 'sheen',
    drift: 'bokeh',
    synonyms: ['glass', 'liquid glass', 'frosted', 'translucent', 'shiny', 'blur'],
  },
  {
    id: 'tidewater',
    name: 'Tidewater',
    hint: 'Clear sea glass with a ripple on every tap.',
    group: 'glass',
    scheme: 'dark',
    title: true,
    ambient: 'caustics',
    press: 'ripple',
    synonyms: ['water', 'sea', 'ocean', 'wave', 'ripple', 'aqua', 'transparent'],
  },
  {
    id: 'fire',
    name: 'Elemental Plane of Fire',
    hint: 'An obsidian forge: basalt, lava seams and molten buttons.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'embers',
    drift: 'sparks',
    synonyms: ['fire', 'flame', 'ember', 'lava', 'efreeti', 'city of brass', 'red', 'orange'],
  },
  {
    id: 'nine-hells',
    name: 'Nine Hells',
    hint: 'An infernal contract: Avernus, red ink, brass rivets and chains.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'ash',
    drift: 'cinders',
    synonyms: ['hell', 'hells', 'avernus', 'baator', 'devil', 'infernal', 'ash', 'brass'],
  },
  {
    id: 'icewind-dale',
    name: 'Icewind Dale',
    hint: 'Aurora over a frozen valley; carved runes and cut ice.',
    group: 'places',
    scheme: 'dark',
    title: true,
    ambient: 'snow',
    drift: 'flakes',
    synonyms: ['ice', 'snow', 'frost', 'winter', 'cold', 'rime', 'ten towns', 'frozen'],
  },
  {
    id: 'feywild',
    name: 'Feywild',
    hint: 'A twilight glade: wisteria, butterflies and glowing mushrooms.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'motes',
    drift: 'fireflies',
    synonyms: ['fey', 'fairy', 'faerie', 'twilight', 'pink', 'whimsy', 'enchanted', 'forest'],
  },
  {
    id: 'shadowfell',
    name: 'Shadowfell',
    hint: 'Ink and gloom: fog, ravens and dead trees; colour only where it matters.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'wisps',
    drift: 'feathers',
    synonyms: ['shadow', 'grey', 'gray', 'gloom', 'raven queen', 'despair', 'muted', 'monochrome'],
  },
  {
    id: 'underdark',
    name: 'Underdark',
    hint: 'Faerzress caverns: violet veins, chipped stone and glowing fungus.',
    group: 'places',
    scheme: 'dark',
    title: true,
    ambient: 'spores',
    drift: 'motes',
    synonyms: ['cave', 'caverns', 'drow', 'fungus', 'mushroom', 'faerzress', 'menzoberranzan'],
  },
  {
    id: 'astral-sea',
    name: 'Astral Sea',
    hint: 'The silver void: nebulae, drifting islands and starlit glass.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'stars',
    drift: 'meteors',
    synonyms: ['astral', 'space', 'stars', 'night sky', 'cosmic', 'void', 'spelljammer', 'silver'],
  },
  {
    id: 'mechanus',
    name: 'Mechanus',
    hint: 'Clockwork order: gears, brushed steel and brass brackets.',
    group: 'planes',
    scheme: 'dark',
    title: true,
    ambient: 'gears',
    synonyms: ['gears', 'clockwork', 'brass', 'steel', 'modron', 'order', 'steampunk', 'machine'],
  },
  {
    id: 'barovia',
    name: 'Barovia',
    hint: 'A castle under a blood moon; blackletter, iron and candlelight.',
    group: 'places',
    scheme: 'dark',
    title: true,
    ambient: 'mist',
    drift: 'bats',
    synonyms: ['ravenloft', 'strahd', 'gothic', 'vampire', 'horror', 'mist', 'crimson', 'candle'],
  },
  {
    id: 'mount-celestia',
    name: 'Mount Celestia',
    hint: 'Warm white and gold; light shines across the title.',
    group: 'light',
    scheme: 'light',
    title: true,
    ambient: 'rays',
    drift: 'glints',
    synonyms: ['celestia', 'heaven', 'holy', 'radiant', 'gold', 'angel', 'light', 'bright'],
  },
  {
    id: 'bloom-day',
    name: 'Bloom Day',
    hint: 'A sunny pastel garden with hand-drawn headings.',
    group: 'garden',
    title: true,
    drift: 'petals',
    scheme: 'light',
    synonyms: ['bloom', 'flowers', 'garden', 'pastel', 'cute', 'cozy', 'spring', 'sunny', 'lilac'],
  },
  {
    id: 'bloom-night',
    name: 'Bloom Night',
    hint: 'The same garden after dark, in plum and rose.',
    group: 'garden',
    title: true,
    drift: 'sparkles',
    scheme: 'dark',
    synonyms: ['bloom', 'flowers', 'garden', 'pastel', 'cozy', 'purple', 'plum', 'gloomy'],
  },
] as const satisfies readonly ThemeInfo[];

export type ThemeId = (typeof THEMES)[number]['id'];

export const THEME_IDS: readonly ThemeId[] = THEMES.map((theme) => theme.id);

// A local dev server started with VITE_SHOW_HIDDEN_THEMES=1 offers hidden themes too, for rework
// previews. Node scripts also read this file, where import.meta.env does not exist.
const env = (import.meta as { env?: Record<string, unknown> }).env;
const showHidden = env?.DEV === true && env.VITE_SHOW_HIDDEN_THEMES === '1';

/** Themes people can pick now (hidden ones are being reworked). */
export const VISIBLE_THEMES: readonly ThemeInfo[] = (THEMES as readonly ThemeInfo[]).filter(
  (theme) => !theme.hidden || showHidden,
);

export function themeInfo(id: ThemeId): ThemeInfo {
  return THEMES.find((theme) => theme.id === id)!;
}
