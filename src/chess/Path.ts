import type { Node, Game, PgnNodeData } from 'chessops/pgn'
import type { Position } from 'chessops'
import type { ChessState } from './State'

import { startingPosition } from 'chessops/pgn'
import { parseSan } from 'chessops/san'

/**
 * a ChessPath refers to a position in a game after a series of moves.
 *   it does this by:
 *     cursor[0] keeping track of the game
 *     cursor[1:] keeping track of steps from the starting position to the target position
 *
 * for a pgn containing:
 * 1. e4 e5 (1...c5 2. Nc3) 2. Nf3 Nc6 *
 * 1. d4 d5 2. Nf3 Nf6 *
 *
 * value             position
 * [0]              starting position for the first game
 * [0, 0]           position after 1. e4
 * [0, 0, 0]        position after 1. e4 e5
 * [0, 0, 1]        position after 1. e4 c5
 * [0, 0, 1, 0]     position after 1. e4 c5 2. Nc3
 *
 * [1]              starting position for the second game
 * [1, 0]           position after 1. d4
 * [1, 0, 0]        position after 1. d4 d5
 */
export type ChessPath = number[];

type SelectedPosition = {
  node: Node<PgnNodeData>
  position: Position
}
type SelectedGame = {
  game: Game<PgnNodeData>
  position: Position
}

export type Selected = {
  game: Game<PgnNodeData>,
  position: Position,
  node: Node<PgnNodeData>,
}

/** gets the Game under the ChessState cursor */
export function getSelectedGame(state: ChessState): SelectedGame {
  const idx = state.cursor[0];
  const game = state.pgn[idx];

  if (!game)
    throw new Error(`invalid ChessPath, game ${idx} does not exist`)

  const position = startingPosition(game.headers)
  if (position.isErr)
    throw position.error

  return { game: game, position: position.value }
}

/** gets the position under the ChessState cursor */
export function getSelectedPosition(position: Position, node: Node<PgnNodeData>, path: ChessPath): SelectedPosition {
  if (path.length == 0)
    return { node, position }

  const child = node.children[path[0]]
  if (!child)
    throw new Error(`invalid Chesspath, move ${path[0]} does not exist`)

  const move = parseSan(position, child.data.san)
  if (!move)
    throw new Error(`invalid PGN, illeagl move ${child.data.san}`);

  position.play(move);

  return getSelectedPosition(position, child, path.slice(1));
}

/** gets the selected game, position, and node */
export function getSelected(state: ChessState): Selected {
  const { position: start, game } = getSelectedGame(state);
  const { node, position } = getSelectedPosition(start, game.moves, state.cursor.slice(1));

  return { game, position, node }
}

/** gets a given path from state */
export function getPath(state: ChessState, path: ChessPath): Selected {
  return getSelected({ ...state, cursor: path })
}

/** compare two paths */
export function samePath(a: ChessPath, b: ChessPath) {
  return a.length === b.length && a.every((part, i) => part === b[i])
}
