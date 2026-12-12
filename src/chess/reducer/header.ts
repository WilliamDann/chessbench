import type { ChessState } from '../State'
import type { ChessActionOf } from './Reducer'

import { getSelected } from '../Path'

/** chessops mutates state, so existing state must be copied for reducer */
function copy(state: ChessState): ChessState {
  const { game } = getSelected(state)
  const gameCopy = { ...game, headers: new Map(game.headers) }
  const pgnCopy = [...state.pgn]
  pgnCopy[state.cursor[0]!] = gameCopy

  return { ...state, pgn: pgnCopy }
}

/** reducer function for setting a header on the selected game */
export default function header(state: ChessState, action: ChessActionOf<'header'>): ChessState {
  const nextState = copy(state)

  const { game } = getSelected(nextState)
  if (action.value === undefined)
    game.headers.delete(action.key)
  else
    game.headers.set(action.key, action.value)

  return nextState
}
