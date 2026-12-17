import type { ChessState } from '../State'
import type { ChessActionOf } from './Reducer'

import { ChildNode } from 'chessops/pgn'
import { getPath } from '../Path'
import { copyGamePath } from './copyGamePath'

/** reducer function for updating data on the selected move (or an explicit path) */
export default function update(state: ChessState, action: ChessActionOf<'update'>): ChessState {
  const path = action.path ?? state.cursor
  const { node } = getPath(state, path)

  if (!(node instanceof ChildNode))
    return state

  const { state: nextState, node: copiedNode } = copyGamePath(
    { ...state, cursor: path },
    path.slice(1),
  )
  if (!(copiedNode instanceof ChildNode))
    return state

  copiedNode.data = { ...copiedNode.data, ...action.data }

  return { ...nextState, cursor: state.cursor }
}
