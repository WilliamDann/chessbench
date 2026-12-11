import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

import { Box, transform, setStartingPosition } from 'chessops/pgn'
import { getSelected } from "../Path";

/** chessops mutates state, so existing state must be copied for reducer */
function copy(state: ChessState): ChessState {
  const current = getSelected(state);
  const gameCpy = { ...current.game, moves: transform(current.game.moves, new Box(null), (_, data) => data) }
  const pgnCpy = [...state.pgn]
  pgnCpy[state.cursor[0]] = gameCpy

  return { ...state, pgn: pgnCpy }
}


function trimBefore(state: ChessState): ChessState {
  state = copy(state)
  const { game, node, position } = getSelected(state)

  game.headers = new Map(game.headers)
  game.moves = node
  setStartingPosition(game.headers, position)

  if (game.headers.has('FEN'))
    game.headers.set('SetUp', '1')
  else game.headers.delete('SetUp')

  return { ...state, cursor: [state.cursor[0]] }
}

function trimAt(state: ChessState): ChessState {
  if (state.cursor.length < 2)
    return state;

  state = copy(state);

  const parent = state.cursor.slice(0, -1);
  const { node } = getSelected({ ...state, cursor: parent });

  node.children.splice(state.cursor[state.cursor.length - 1]!, 1);

  return { ...state, cursor: parent };
}

function trimAfter(state: ChessState): ChessState {
  state = copy(state);
  getSelected(state).node.children = [];
  return state;
}

/** reducer function for appending a move to chess state */
export default function trim(state: ChessState, action: ChessActionOf<'trim'>): ChessState {
  switch (action.to) {
    case 'start': return trimBefore(state)
    case 'end': return trimAfter(state)
    case undefined: return trimAt(state)
  }
}
