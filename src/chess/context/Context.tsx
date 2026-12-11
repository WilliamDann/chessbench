
import type { Dispatch, ReactNode } from 'react';
import type { ChessAction } from '../reducer/Reducer';
import type { ChessState } from '../reducer/Reducer';
import type { Result } from 'neverthrow';

import { defaultGame, parsePgn } from 'chessops/pgn'
import { createContext, useContext, useReducer } from 'react'
import { chessReducer } from '../reducer/Reducer'
import { err, ok } from 'neverthrow'


const ChessStateContext = createContext<ChessState | null>(null);
const ChessDispatchContext = createContext<Dispatch<ChessAction> | null>(null);


export function useChessState(): ChessState {
  const ctx = useContext(ChessStateContext);
  if (!ctx)
    throw new Error('useChessState must exist inside ChessContext');
  return ctx;
}

export function useChessDispatch(): Dispatch<ChessAction> {
  const ctx = useContext(ChessDispatchContext);
  if (!ctx)
    throw new Error('useChessDispatch must exist inside ChessContext');
  return ctx;
}


export type ChessContextProps = {
  pgn?: string
  children: ReactNode
}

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
