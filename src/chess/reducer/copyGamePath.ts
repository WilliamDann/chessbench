import type { ChessState } from '../State'
import type { PgnNodeData } from 'chessops/pgn'

import { ChildNode, Node } from 'chessops/pgn'

/** Copy only the nodes and child arrays along the path to the target. */
function copyNodePath(
  node: Node<PgnNodeData>,
  path: number[],
): { root: Node<PgnNodeData>; target: Node<PgnNodeData> } {
  const copy = node instanceof ChildNode
    ? new ChildNode(node.data)
    : new Node<PgnNodeData>()

  copy.children = [...node.children]

  if (path.length === 0)
    return { root: copy, target: copy }

  const [index, ...rest] = path
  const child = node.children[index]

  if (!child)
    throw new Error(`invalid ChessPath, move ${index} does not exist`)

  const copiedChild = copyNodePath(child, rest)
  if (!(copiedChild.root instanceof ChildNode))
    throw new Error('invalid PGN tree, expected a child node')

  copy.children[index] = copiedChild.root

  return { root: copy, target: copiedChild.target }
}

/** Copy the selected game's tree path and return the copied node at its end. */
export function copyGamePath(
  state: ChessState,
  path: number[],
): { state: ChessState; node: Node<PgnNodeData> } {
  const gameIndex = state.cursor[0]
  const game = state.pgn[gameIndex]

  if (!game)
    throw new Error(`invalid ChessPath, game ${gameIndex} does not exist`)

  const { root, target } = copyNodePath(game.moves, path)
  const pgn = [...state.pgn]
  pgn[gameIndex] = { ...game, moves: root }

  return { state: { ...state, pgn }, node: target }
}
