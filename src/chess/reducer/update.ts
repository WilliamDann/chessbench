import type { ChessState } from '../State'
import type { ChessActionOf } from './Reducer'

import { Box, ChildNode, transform } from 'chessops/pgn'
import { getSelected } from '../Path'

/** chessops mutates state, so existing state must be copied for reducer */
function copy(state: ChessState): ChessState {
  const { game } = getSelected(state)
  const gameCopy = {
    ...game,
    moves: transform(game.moves, new Box(null), (_, data) => data),
  }
  const pgnCopy = [...state.pgn]
  pgnCopy[state.cursor[0]!] = gameCopy

  return { ...state, pgn: pgnCopy }
}

/** reducer function for updating data on the selected move */
export default function update(state: ChessState, action: ChessActionOf<'update'>): ChessState {
  const nextState = copy(state)
  const { node } = getSelected(nextState)

  if (!(node instanceof ChildNode))
    return state

  node.data = { ...node.data, ...action.data }

  return nextState
}
