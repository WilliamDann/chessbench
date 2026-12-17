import type { Game, PgnNodeData } from 'chessops/pgn'

import { startingPosition } from 'chessops/pgn'

import { useChessDispatch } from '../hooks/useChessDispatch'
import { useChessState } from '../hooks/useChessState'

import './GameSelector.css'

export type GameSummary = {
  title: string
  meta: string | null
  result: string | null
}

const PREVIEW_PLIES = 6

const RESULT_LABELS: Record<string, string> = {
  '1-0': '1–0',
  '0-1': '0–1',
  '1/2-1/2': '½–½',
}

function readHeader(headers: Map<string, string>, key: string): string | null {
  const value = headers.get(key)?.trim()
  if (!value || value === '?' || value === '-') return null
  return value
}

function readDate(headers: Map<string, string>): string | null {
  const value = headers.get('Date')?.trim()
  if (!value) return null

  const parts = value.split('.')
  if (parts.every(part => /^\?+$/.test(part))) return null

  while (parts.length > 0 && /^\?+$/.test(parts[parts.length - 1]!)) {
    parts.pop()
  }

  return parts.length > 0 ? parts.join('.') : null
}

function readResult(headers: Map<string, string>): string | null {
  const value = headers.get('Result')?.trim()
  return value ? (RESULT_LABELS[value] ?? null) : null
}

function formatMovePreview(game: Game<PgnNodeData>): string | null {
  let node = game.moves.children[0]
  if (!node) return null

  const start = startingPosition(game.headers)
  let moveNumber = start.isOk ? start.value.fullmoves : 1
  let turn: 'white' | 'black' = start.isOk ? start.value.turn : 'white'

  const tokens: string[] = []
  let plies = 0

  while (node && plies < PREVIEW_PLIES) {
    if (turn === 'white') {
      tokens.push(`${moveNumber}. ${node.data.san}`)
      turn = 'black'
    } else {
      tokens.push(plies === 0 ? `${moveNumber}... ${node.data.san}` : node.data.san)
      moveNumber += 1
      turn = 'white'
    }

    plies += 1
    node = node.children[0]
  }

  const preview = tokens.join(' ')
  return node ? `${preview}…` : preview
}

export function formatGameSummary(game: Game<PgnNodeData>, index: number): GameSummary {
  const { headers } = game
  const white = readHeader(headers, 'White')
  const black = readHeader(headers, 'Black')
  const event = readHeader(headers, 'Event')
  const chapter = readHeader(headers, 'ChapterName')
  const study = readHeader(headers, 'StudyName')
  const site = readHeader(headers, 'Site')
  const round = readHeader(headers, 'Round')
  const date = readDate(headers)
  const eco = readHeader(headers, 'ECO')
  const opening = readHeader(headers, 'Opening')

  let title: string
  const metaParts: string[] = []

  if (white || black) {
    title = `${white ?? '?'} – ${black ?? '?'}`
    const context = event ?? chapter ?? study
    if (context) metaParts.push(context)
    if (round && (!context || !context.toLowerCase().includes(`round ${round.toLowerCase()}`))) {
      metaParts.push(`Rd ${round}`)
    }
    if (date) metaParts.push(date)
    if (eco) metaParts.push(eco)
  } else if (chapter) {
    title = chapter
    if (study && study !== chapter) {
      metaParts.push(study)
    } else if (event && event !== chapter) {
      metaParts.push(event)
    }
    if (date) metaParts.push(date)
    if (eco) metaParts.push(eco)
  } else if (event) {
    title = event
    if (round && !event.toLowerCase().includes(`round ${round.toLowerCase()}`)) {
      metaParts.push(`Rd ${round}`)
    }
    if (site && site !== event) metaParts.push(site)
    if (date) metaParts.push(date)
    if (eco) metaParts.push(eco)
  } else if (opening) {
    title = opening
    if (eco) metaParts.push(eco)
    if (date) metaParts.push(date)
  } else {
    title = `Game ${index + 1}`
    if (date) metaParts.push(date)
    if (eco) metaParts.push(eco)
  }

  const meta = metaParts.length > 0 ? metaParts.join(' · ') : formatMovePreview(game)

  return {
    title,
    meta,
    result: readResult(headers),
  }
}

/** Displays the games loaded in ChessContext and selects which game is active. */
export default function GameSelector() {
  const { pgn, cursor } = useChessState()
  const dispatch = useChessDispatch()
  const activeGameIndex = cursor[0]

  const selectGame = (index: number) => {
    if (index === activeGameIndex) return
    dispatch({ action: 'select', to: [index] })
  }

  return (
    <div className="game-selector">
      <ol aria-label="Games" className="game-selector__list">
        {pgn.map((game, index) => {
          const active = index === activeGameIndex
          const { title, meta, result } = formatGameSummary(game, index)

          return (
            <li key={index}>
              <button
                type="button"
                aria-current={active ? 'true' : undefined}
                className={active ? 'game-selector__item selected' : 'game-selector__item'}
                onClick={() => selectGame(index)}
              >
                <span className="game-selector__index" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="game-selector__content">
                  <span className="game-selector__title">{title}</span>
                  {meta && <span className="game-selector__meta">{meta}</span>}
                </span>
                {result && <span className="game-selector__result">{result}</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
