import type { ReactNode } from 'react';

/** Backstory, Wishlist and Journal while the DM edits the character: readable, never changed (D288). */
export function PlayerOnly({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 p-4">
      <header>
        <h1 className="font-display text-xl text-text">{title}</h1>
        <p role="note" className="text-xs text-text-muted">
          This belongs to the player. The DM can read it but not change it.
        </p>
      </header>
      {children}
    </div>
  );
}
