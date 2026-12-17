import { defaultGame, parsePgn } from 'chessops/pgn'
import { describe, expect, test } from 'vitest'

import { formatGameSummary } from './GameSelector'

describe('formatGameSummary', () => {
  test('formats a tournament game with players, event, date, ECO, and result', () => {
    const [game] = parsePgn(`
[Event "Oregon Open 2026: Round 1"]
[Date "2026.09.13"]
[White "William Dann"]
[Black "Victor Diego"]
[Result "1/2-1/2"]
[ECO "C54"]

1. e4 e5 2. Nf3 Nc6 1/2-1/2
`)
    expect(formatGameSummary(game!, 0)).toEqual({
      title: 'William Dann – Victor Diego',
      meta: 'Oregon Open 2026: Round 1 · 2026.09.13 · C54',
      result: '½–½',
    })
  })

  test('includes round when it is not already in the event header', () => {
    const [game] = parsePgn(`
[Event "Norway Chess"]
[Round "3"]
[Date "2026.06.02"]
[White "Magnus Carlsen"]
[Black "Hikaru Nakamura"]
[Result "1-0"]

1. e4 e5 1-0
`)
    expect(formatGameSummary(game!, 0)).toEqual({
      title: 'Magnus Carlsen – Hikaru Nakamura',
      meta: 'Norway Chess · Rd 3 · 2026.06.02',
      result: '1–0',
    })
  })

  test('uses ChapterName and StudyName when player headers are missing', () => {
    const [game] = parsePgn(`
[Event "Sicilian Najdorf: 6. Bg5 Mainline"]
[StudyName "Sicilian Najdorf"]
[ChapterName "6. Bg5 Mainline"]
[ECO "B90"]
[White "?"]
[Black "?"]
[Result "*"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 *
`)
    expect(formatGameSummary(game!, 0)).toEqual({
      title: '6. Bg5 Mainline',
      meta: 'Sicilian Najdorf · B90',
      result: null,
    })
  })

  test('falls back to event and move preview when other metadata is absent', () => {
    const [game] = parsePgn(`
[Event "Italian Game"]
[Result "*"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 *
`)
    expect(formatGameSummary(game!, 0)).toEqual({
      title: 'Italian Game',
      meta: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5…',
      result: null,
    })
  })

  test('formats untitled games with numbered fallback and move preview respecting Black-to-move FEN', () => {
    const [game] = parsePgn(`
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]

1... c5 2. Nf3 d6 *
`)
    expect(formatGameSummary(game!, 2)).toEqual({
      title: 'Game 3',
      meta: '1... c5 2. Nf3 d6',
      result: null,
    })
  })

  test('handles partial dates and empty default games', () => {
    const [partialDate] = parsePgn(`
[White "Alice"]
[Black "Bob"]
[Date "2026.??.??"]
[Result "0-1"]

*
`)
    expect(formatGameSummary(partialDate!, 0)).toEqual({
      title: 'Alice – Bob',
      meta: '2026',
      result: '0–1',
    })

    expect(formatGameSummary(defaultGame(), 0)).toEqual({
      title: 'Game 1',
      meta: null,
      result: null,
    })
  })
})
