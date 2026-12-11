
import type { Move } from 'chessops';
import type { Game, PgnNodeData } from 'chessops/pgn'

export type ChessState = {
  pgn: Game<PgnNodeData>[];
  cursor: number[];
}

export type ChessAction =
  | { type: 'select', path: number[] }
  | { type: 'add', move: Move }
  | { type: 'remove', from: number[], to: 'left' | 'right' }

export function chessReducer(state: ChessState, action: ChessAction): ChessState {
  switch (action.type) {
    case 'select': return state
    case 'add': return state
    case 'remove': return state
  }
}
