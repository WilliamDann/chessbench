import type { Dispatch, ReactNode } from 'react';
import type { ChessAction } from './reducer/Reducer';
import type { ChessState } from './State';

import { createContext, useReducer } from 'react'
import { createChessState } from './State';
import { chessReducer } from './reducer/Reducer'

export const ChessStateContext = createContext<ChessState | null>(null);
export const ChessDispatchContext = createContext<Dispatch<ChessAction> | null>(null);

export type ChessContextProps = {
  pgn?: string
  children: ReactNode
}

/** a ChessContext holds chessground game state */
export function ChessContext({ pgn, children }: ChessContextProps) {
  const [state, dispatch] = useReducer(chessReducer, pgn, createChessState)

  return (
    <ChessStateContext.Provider value={state}>
      <ChessDispatchContext.Provider value={dispatch}>
        {children}
      </ChessDispatchContext.Provider>
    </ChessStateContext.Provider>
  )
}
