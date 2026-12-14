import type { ChessState } from '../State'
import type { ChessActionOf } from './Reducer'

import { ChildNode } from 'chessops/pgn'
import { getSelected } from '../Path'
import { copyGamePath } from './copyGamePath'

/** reducer function for updating data on the selected move */
export default function update(state: ChessState, action: ChessActionOf<'update'>): ChessState {
  const { node } = getSelected(state)

  if (!(node instanceof ChildNode))
    return state

  const { state: nextState, node: copiedNode } = copyGamePath(state, state.cursor.slice(1))
  if (!(copiedNode instanceof ChildNode))
    return state

  copiedNode.data = { ...copiedNode.data, ...action.data }

  return nextState
}
