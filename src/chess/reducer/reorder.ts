import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import { getPath } from "../Path";
import { copyGamePath } from './copyGamePath'

type SelectedVariation = {
  fromIndex: number;
  parentCursor: number[];
  siblingCount: number;
}

function getSelectedVariation(state: ChessState): SelectedVariation | undefined {
  if (state.cursor.length <= 2)
    return undefined;

  const fromIndex = state.cursor[state.cursor.length - 1]!;
  const parentCursor = state.cursor.slice(0, -1);
  const { node: parent } = getPath(state, parentCursor);

  if (fromIndex <= 0 || fromIndex >= parent.children.length)
    return undefined;

  return { fromIndex, parentCursor, siblingCount: parent.children.length };
}

function promoteVariation(state: ChessState): ChessState {
  const selected = getSelectedVariation(state);
  if (!selected)
    return state;

  const { state: nextState, node: parent } = copyGamePath(state, selected.parentCursor.slice(1));
  const variation = parent.children[selected.fromIndex];
  if (!variation)
    return state;

  parent.children.splice(selected.fromIndex, 1);
  parent.children.unshift(variation);

  return {
    ...nextState,
    cursor: [...selected.parentCursor, 0],
  };
}

function reorderVariation(state: ChessState, toIndex: number): ChessState {
  const selected = getSelectedVariation(state);
  if (
    !selected ||
    !Number.isInteger(toIndex) ||
    toIndex <= 0 ||
    toIndex >= selected.siblingCount ||
    toIndex === selected.fromIndex
  ) {
    return state;
  }

  const { state: nextState, node: parent } = copyGamePath(state, selected.parentCursor.slice(1));
  const variation = parent.children[selected.fromIndex];
  if (!variation)
    return state;

  parent.children.splice(selected.fromIndex, 1);
  parent.children.splice(toIndex, 0, variation);

  return {
    ...nextState,
    cursor: [...selected.parentCursor, toIndex],
  };
}

/** reducer function for reordering variations in chess state */
export default function reorder(state: ChessState, action: ChessActionOf<'reorder'>): ChessState {
  if (action.toIndex === 0)
    return promoteVariation(state);

  return reorderVariation(state, action.toIndex);
}
