import type { Dispatch, ReactNode } from 'react';
import type { ChessAction } from './reducer/Reducer';
import type { ChessState } from './State';

import { defaultGame, parsePgn } from 'chessops/pgn'
import { createContext, useReducer } from 'react'
import { chessReducer } from './reducer/Reducer'

export const ChessStateContext = createContext<ChessState | null>(null);
export const ChessDispatchContext = createContext<Dispatch<ChessAction> | null>(null);

export type ChessContextProps = {
  pgn?: string
  children: ReactNode
}

/** a ChessContext holds chessground game state */
export function ChessContext({ pgn, children }: ChessContextProps) {
  const [state, dispatch] = useReducer(
    chessReducer,
    pgn,
    (pgn): ChessState => {
      const games = pgn ? parsePgn(pgn) : [];
      return {
        pgn: games.length > 0 ? games : [defaultGame()],
        cursor: [0]
      }
    }
  )

  return (
    <ChessStateContext.Provider value={state}>
      <ChessDispatchContext.Provider value={dispatch}>
        {children}
      </ChessDispatchContext.Provider>
    </ChessStateContext.Provider>
  )
}
