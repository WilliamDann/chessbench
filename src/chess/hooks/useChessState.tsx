import type { ChessState } from '../State';

import { useContext } from 'react'
import { ChessStateContext } from '../Context';

export function useChessState(): ChessState {
  const ctx = useContext(ChessStateContext);
  if (!ctx)
    throw new Error('useChessState must exist inside ChessContext');
  return ctx;
}

