import { createContext, useContext } from 'react';
import { Protocol } from './types';

export type ModalState =
  | { type: 'protocol'; protocol?: Protocol }
  | { type: 'dose'; protocolId: string }
  | { type: 'paywall'; reason?: string }
  | null;

export interface NavCtx {
  pro: boolean;
  setPro: (v: boolean) => void;
  open: (m: ModalState) => void;
  close: () => void;
  /** Runs fn when Pro, otherwise opens the paywall. */
  requirePro: (fn: () => void, reason?: string) => void;
}
export const Nav = createContext<NavCtx>(null as any);
export const useNav = () => useContext(Nav);
