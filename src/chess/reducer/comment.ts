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

/** reducer function for adding a comment to the selected move */
export default function comment(state: ChessState, action: ChessActionOf<'comment'>): ChessState {
  const nextState = copy(state)
  const { node } = getSelected(nextState)

  if (!(node instanceof ChildNode))
    return state

  node.data = {
    ...node.data,
    comments: [...(node.data.comments ?? []), action.value],
  }

  return nextState
}
