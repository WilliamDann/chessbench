import type { Move } from 'chessops'
import type { Game, PgnNodeData } from 'chessops/pgn'

import type { ChessState } from '../State';
import type { ChessPath } from '../Path';

import select from './select.ts'
import addMove from './addMove.ts';
import { addGame, addGames } from './addGame.ts';
import removeGame from './removeGame.ts';
import trim from './trim.ts';
import reorder from './reorder.ts';
import header from './header.ts';
import update from './update.ts';

export type ChessAction =
  | { action: 'select', to: ChessPath }

  | { action: 'addMove', move: Move }
  | { action: 'addGame', game: Game<PgnNodeData> }
  | { action: 'addGames', games: Game<PgnNodeData>[] }
  | { action: 'removeGame', gameIndex: number }

  | { action: 'trim', to?: 'start' | 'end' }
  | { action: 'reorder', toIndex: number }

  | { action: 'header', key: string, value: string | undefined }
  | { action: 'update', data: Partial<PgnNodeData>, path?: ChessPath }

export type ChessActionOf<T extends ChessAction['action']> =
  Extract<ChessAction, { action: T }>;

export function chessReducer(state: ChessState, action: ChessAction): ChessState {
  switch (action.action) {
    case 'select': return select(state, action);

    case 'addMove': return addMove(state, action);
    case 'addGame': return addGame(state, action);
    case 'addGames': return addGames(state, action);
    case 'removeGame': return removeGame(state, action);

    case 'trim': return trim(state, action);
    case 'reorder': return reorder(state, action);

    case 'header': return header(state, action);
    case 'update': return update(state, action);
  }
}
