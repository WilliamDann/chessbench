import { makePgn, parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import update from './update'

function makeTestState(cursor: number[], pgn = '[Event "Test"]\n\n1. e4 *'): ChessState {
  return { pgn: parsePgn(pgn), cursor }
}

test('updates data on the selected move without mutating the input', () => {
  const state = makeTestState([0, 0])
  const next = update(state, { action: 'update', data: { comments: ['A note'], nags: [1, 3] } })

  expect(next.pgn[0]?.moves.children[0]?.data).toEqual({ san: 'e4', comments: ['A note'], nags: [1, 3] })
  expect(state.pgn[0]?.moves.children[0]?.data).toEqual({ san: 'e4' })
  expect(next.cursor).toEqual([0, 0])
})

test('updates comments at the start of the game without mutating the input', () => {
  const state = makeTestState([0])
  const next = update(state, { action: 'update', data: { comments: ['Game intro'] } })

  expect(next.pgn[0]?.comments).toEqual(['Game intro'])
  expect(state.pgn[0]?.comments).toBeUndefined()
  expect(next.cursor).toEqual([0])
  expect(makePgn(next.pgn[0]!)).toContain('{ Game intro } 1. e4 *')
})

test('updates game comments at an explicit root path without changing the cursor', () => {
  const state = makeTestState([0, 0])
  const next = update(state, {
    action: 'update',
    path: [0],
    data: { comments: ['Opening overview'] },
  })

  expect(next.pgn[0]?.comments).toEqual(['Opening overview'])
  expect(state.pgn[0]?.comments).toBeUndefined()
  expect(next.cursor).toEqual([0, 0])
})

test('clears game comments when updated to undefined', () => {
  const state = makeTestState([0], '[Event "Test"]\n\n{ Intro } 1. e4 *')
  const next = update(state, { action: 'update', data: { comments: undefined } })

  expect(next.pgn[0]?.comments).toBeUndefined()
  expect(state.pgn[0]?.comments).toEqual(['Intro'])
})

test('returns the original state when updating non-comment data at the start of a game', () => {
  const state = makeTestState([0])

  expect(update(state, { action: 'update', data: { nags: [1] } })).toBe(state)
})

test('updates data at an explicit path without changing the cursor', () => {
  const state = makeTestState([0, 0], '[Event "Test"]\n\n1. e4 e5 *')
  const next = update(state, {
    action: 'update',
    path: [0, 0, 0],
    data: { comments: ['Reply'] },
  })

  expect(next.pgn[0]?.moves.children[0]?.children[0]?.data).toEqual({ san: 'e5', comments: ['Reply'] })
  expect(state.pgn[0]?.moves.children[0]?.children[0]?.data).toEqual({ san: 'e5' })
  expect(next.cursor).toEqual([0, 0])
})
