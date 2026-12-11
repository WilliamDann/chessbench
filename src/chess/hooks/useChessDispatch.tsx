import type { ChessAction } from '../reducer/Reducer'
import type { Dispatch } from 'react'

import { useContext } from 'react'
import { ChessDispatchContext } from '../Context';

export function useChessDispatch(): Dispatch<ChessAction> {
  const ctx = useContext(ChessDispatchContext);
  if (!ctx)
    throw new Error('useChessDispatch must exist inside ChessContext');
  return ctx;
}
