import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import { Box, ChildNode, transform } from 'chessops/pgn'
import { makeSan } from "chessops/san";
import { getSelected } from "../Path";

/** chessops mutates state, so existing state must be copied for reducer */
function copy(state: ChessState): ChessState {
  const current = getSelected(state);
  const gameCpy = { ...current.game, moves: transform(current.game.moves, new Box(null), (_, data) => data) }
  const pgnCpy = [...state.pgn]
  pgnCpy[state.cursor[0]] = gameCpy

  return { ...state, pgn: pgnCpy }
}

/** reducer function for appending a move to chess state */
export default function addMove(state: ChessState, action: ChessActionOf<'addMove'>): ChessState {
  const nextState = copy(state);
  const { position, node } = getSelected(nextState)

  if (!position.isLegal(action.move))
    throw new Error(`illegal move`)

  const san = makeSan(position, action.move)
  let sanIdx = node.children.findIndex(child => child.data.san === san);

  if (sanIdx === -1) {
    sanIdx = node.children.length;
    node.children.push(new ChildNode({ san }))
  }

  return {
    ...nextState,
    cursor: [...state.cursor, sanIdx]
  }
}
