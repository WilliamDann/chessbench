import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import { copyGamePath } from './copyGamePath'

test('copies the path to the target and shares untouched branches', () => {
  const state: ChessState = {
    pgn: parsePgn(`
[Event "First"]

1. e4 e5 (1... c5 2. Nc3) *

[Event "Second"]

1. d4 *
`),
    cursor: [0],
  }
  const root = state.pgn[0]!.moves
  const e4 = root.children[0]!
  const e5 = e4.children[0]!
  const c5 = e4.children[1]!
  const otherGame = state.pgn[1]!

  const { state: next, node } = copyGamePath(state, [0])
  const copiedE4 = next.pgn[0]!.moves.children[0]!

  expect(next.pgn[0]!.moves).not.toBe(root)
  expect(copiedE4).not.toBe(e4)
  expect(node).toBe(copiedE4)
  expect(copiedE4.children).not.toBe(e4.children)
  expect(copiedE4.children[0]).toBe(e5)
  expect(copiedE4.children[1]).toBe(c5)
  expect(next.pgn[1]).toBe(otherGame)
  expect(state.pgn[0]!.moves).toBe(root)
})
