import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import { ChildNode } from 'chessops/pgn'
import { makeSan } from "chessops/san";
import { getSelected } from "../Path";
import { copyGamePath } from './copyGamePath'

/** reducer function for appending a move to chess state */
export default function addMove(state: ChessState, action: ChessActionOf<'addMove'>): ChessState {
  const { position, node } = getSelected(state)

  if (!position.isLegal(action.move))
    return state;

  const san = makeSan(position, action.move)
  const existingIndex = node.children.findIndex(child => child.data.san === san);

  if (existingIndex !== -1) {
    return {
      ...state,
      cursor: [...state.cursor, existingIndex],
    }
  }

  const { state: nextState, node: target } = copyGamePath(state, state.cursor.slice(1))
  const moveIndex = target.children.length
  target.children.push(new ChildNode({ san }))

  return {
    ...nextState,
    cursor: [...state.cursor, moveIndex],
  }
}
