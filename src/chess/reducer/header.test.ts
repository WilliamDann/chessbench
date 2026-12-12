import { parsePgn } from 'chessops/pgn'
import { expect, test } from 'vitest'

import type { ChessState } from '../State'
import header from './header'

const TEST_PGN = `
[Event "First"]

*

[Event "Second"]

*
`

function makeTestState(cursor: number[]): ChessState {
  return { pgn: parsePgn(TEST_PGN), cursor }
}

test('sets a header on the selected game without mutating the input', () => {
  const state = makeTestState([1])
  const next = header(state, { action: 'header', key: 'Event', value: 'Updated' })

  expect(next.pgn[1]?.headers.get('Event')).toBe('Updated')
  expect(next.pgn[0]?.headers.get('Event')).toBe('First')
  expect(state.pgn[1]?.headers.get('Event')).toBe('Second')
  expect(next.cursor).toEqual([1])
})

test('adds a header that was not already present', () => {
  const state = makeTestState([0])
  const next = header(state, { action: 'header', key: 'CustomKey', value: 'Local' })

  expect(next.pgn[0]?.headers.get('CustomKey')).toBe('Local')
  expect(state.pgn[0]?.headers.has('CustomKey')).toBe(false)
})

test('deletes a header when its value is undefined without mutating the input', () => {
  const state = makeTestState([0])
  const next = header(state, { action: 'header', key: 'Event', value: undefined })

  expect(next.pgn[0]?.headers.has('Event')).toBe(false)
  expect(state.pgn[0]?.headers.get('Event')).toBe('First')
})
