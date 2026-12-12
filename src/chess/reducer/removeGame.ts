import { defaultGame } from 'chessops/pgn'

import type { ChessState } from '../State'
import type { ChessActionOf } from './Reducer'

/** chess state must be copied before its game list is changed */
function copy(state: ChessState): ChessState {
  return { ...state, pgn: [...state.pgn] }
}

/** reducer function for removing a game from chess state */
export default function removeGame(
  state: ChessState,
  action: ChessActionOf<'removeGame'>,
): ChessState {
  const { gameIndex } = action
  if (!Number.isInteger(gameIndex) || gameIndex < 0 || gameIndex >= state.pgn.length)
    return state

  state = copy(state)
  state.pgn.splice(gameIndex, 1)

  if (state.pgn.length === 0) {
    return {
      ...state,
      pgn: [defaultGame()],
      cursor: [0],
    }
  }

  return { ...state, cursor: [0] }
}
