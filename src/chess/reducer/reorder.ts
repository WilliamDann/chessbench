import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import { Box, transform } from 'chessops/pgn'
import { getPath, getSelected } from "../Path";

/** chessops mutates state, so existing state must be copied for reducer */
function copy(state: ChessState): ChessState {
  const current = getSelected(state);
  const gameCpy = { ...current.game, moves: transform(current.game.moves, new Box(null), (_, data) => data) }
  const pgnCpy = [...state.pgn]
  pgnCpy[state.cursor[0]] = gameCpy

  return { ...state, pgn: pgnCpy }
}

/** reducer function for reordering variations in chess state */
export default function reorder(state: ChessState, action: ChessActionOf<'reorder'>): ChessState {
  if (state.cursor.length <= 2)
    return state;

  const fromIndex = state.cursor[state.cursor.length - 1]!;
  const parentCursor = state.cursor.slice(0, -1);
  const { node: originalParent } = getPath(state, parentCursor);

  if (
    fromIndex <= 0 ||
    fromIndex >= originalParent.children.length ||
    !Number.isInteger(action.toIndex) ||
    action.toIndex < 0 ||
    action.toIndex >= originalParent.children.length ||
    action.toIndex === fromIndex
  ) {
    return state;
  }

  const nextState = copy(state);
  const { node: parent } = getSelected({ ...nextState, cursor: parentCursor });
  const moved = parent.children[fromIndex];
  if (!moved)
    return state;

  parent.children.splice(fromIndex, 1);
  parent.children.splice(action.toIndex, 0, moved);

  return {
    ...nextState,
    cursor: [...parentCursor, action.toIndex],
  };
}
