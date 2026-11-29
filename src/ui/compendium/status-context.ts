import { createContext } from 'react';

/** Where an underlined effect name goes. No provider: names stay plain text. */
export interface StatusLinks {
  openStatus: (statusId: string) => void;
}

export const StatusLinkContext = createContext<StatusLinks | null>(null);
