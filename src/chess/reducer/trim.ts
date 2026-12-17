import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import type { PgnNodeData } from 'chessops/pgn'
import { Node, setStartingPosition } from 'chessops/pgn'
import { getSelected } from "../Path";
import { copyGamePath } from './copyGamePath'

function trimBefore(state: ChessState): ChessState {
  const { game, node, position } = getSelected(state)

  const headers = new Map(game.headers)
  setStartingPosition(headers, position)

  if (headers.has('FEN'))
    headers.set('SetUp', '1')
  else headers.delete('SetUp')

  const moves = new Node<PgnNodeData>()
  moves.children = [...node.children]

  const gameIndex = state.cursor[0]!
  const pgn = [...state.pgn]
  pgn[gameIndex] = { ...game, headers, moves }

  return { ...state, pgn, cursor: [gameIndex] }
}

function trimAt(state: ChessState): ChessState {
  if (state.cursor.length < 2)
    return state;

  const parent = state.cursor.slice(0, -1);
  // Validate the selected path before copying its parent path.
  getSelected(state)

  const { state: nextState, node } = copyGamePath(state, parent.slice(1))

  node.children.splice(state.cursor[state.cursor.length - 1]!, 1);

  return { ...nextState, cursor: parent };
}

function trimAfter(state: ChessState): ChessState {
  const { state: nextState, node } = copyGamePath(state, state.cursor.slice(1))
  node.children = [];
  return nextState;
}

/** reducer function for removing moves from chess state */
export default function trim(state: ChessState, action: ChessActionOf<'trim'>): ChessState {
  switch (action.to) {
    case 'start': return trimBefore(state)
    case 'end': return trimAfter(state)
    case undefined: return trimAt(state)
  }
}
