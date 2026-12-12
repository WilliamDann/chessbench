import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import comment from './comment'

function makeTestState(cursor: number[], pgn = '[Event "Test"]\n\n1. e4 *'): ChessState {
  return { pgn: parsePgn(pgn), cursor }
}

test('adds a comment to the selected move without mutating the input', () => {
  const state = makeTestState([0, 0])
  const next = comment(state, { action: 'comment', value: 'A note' })

  expect(next.pgn[0]?.moves.children[0]?.data.comments).toEqual(['A note'])
  expect(state.pgn[0]?.moves.children[0]?.data.comments).toBeUndefined()
  expect(next.cursor).toEqual([0, 0])
})

test('returns the original state when no move is selected', () => {
  const state = makeTestState([0])

  expect(comment(state, { action: 'comment', value: 'A note' })).toBe(state)
})
