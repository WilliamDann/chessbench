import type { Move } from 'chessops'
import type { Game, PgnNodeData } from 'chessops/pgn'

import type { ChessState } from '../State';
import type { ChessPath } from '../Path';

import select from './select.ts'
import addMove from './addMove.ts';
import { addGame, addGames } from './addGame.ts';

export type ChessAction =
  | { action: 'select', to: ChessPath }

  | { action: 'addMove', move: Move }
  | { action: 'addGame', game: Game<PgnNodeData> }
  | { action: 'addGames', games: Game<PgnNodeData>[] }

  | { action: 'trim', from: ChessPath, to?: 'start' | 'end' }
  | { action: 'reorder', toIndex: number }

  | { action: 'header', key: string, value: string }
  | { action: 'command', key: string, value: string }
  | { action: 'comment', value: string }

export type ChessActionOf<T extends ChessAction['action']> =
  Extract<ChessAction, { action: T }>;

export function chessReducer(state: ChessState, action: ChessAction): ChessState {
  switch (action.action) {
    case 'select': return select(state, action);
    case 'addMove': return addMove(state, action);
    case 'addGame': return addGame(state, action);
    case 'addGames': return addGames(state, action);

    default: return state;
  }
}
