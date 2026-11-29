import type { ReactNode } from 'react';
import { registry as bundled } from '../../data/registry';
import type { Registry } from '../../engine/registry';
import { linkStatuses } from './status-links';
import { StatusSegments } from './StatusText';

/**
 * Makes a text renderer that links the first mention of each effect across everything it
 * renders. Call it in the render body so every render starts with a fresh `seen` set.
 * `own` lists effect ids that must not link (a page about that effect).
 */
export function statusTextRenderer(own: readonly string[] = [], registry: Registry = bundled) {
  const seen = new Set<string>(own);
  // Same text, same result: a child that renders twice must not lose its links.
  const done = new Map<string, ReactNode>();
  return (text: string): ReactNode => {
    let node = done.get(text);
    if (node === undefined) {
      node = <StatusSegments segments={linkStatuses(text, seen, registry)} />;
      done.set(text, node);
    }
    return node;
  };
}
