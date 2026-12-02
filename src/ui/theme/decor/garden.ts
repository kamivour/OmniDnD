/** Narrowest free margin (px) worth decorating, and the widest column the frame uses. */
export const MIN_ROOM = 104;
export const MAX_COLUMN = 150;

/**
 * Width of each garden column for the free space beside the content, or 0 for none. Only the
 * hub screens leave margins (their content stops at 1024 px); character screens fill the window.
 */
export function gardenColumn(room: number): number {
  return room >= MIN_ROOM ? Math.min(room - 16, MAX_COLUMN) : 0;
}
