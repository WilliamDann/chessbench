import type { Move, Position } from 'chessops'
import type { Game, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '../Path'

import { defaultGame, setStartingPosition } from 'chessops/pgn'
import { useMemo } from 'react'
import { useChessDispatch } from './useChessDispatch'

export function useChessActions() {
  const dispatch = useChessDispatch()

  return useMemo(() => ({
    select: (to: ChessPath) =>
      dispatch({ action: 'select', to }),

    addMove: (move: Move) =>
      dispatch({ action: 'addMove', move }),
    addGame: (game: Game<PgnNodeData>) =>
      dispatch({ action: 'addGame', game }),
    addPosition: (position: Position) => {
      const game = defaultGame<PgnNodeData>()
      setStartingPosition(game.headers, position)
      dispatch({ action: 'addGame', game })
    },
    addGames: (games: Game<PgnNodeData>[]) =>
      dispatch({ action: 'addGames', games }),
    removeGame: (gameIndex: number) =>
      dispatch({ action: 'removeGame', gameIndex }),

    trim: (to?: 'start' | 'end') =>
      dispatch({ action: 'trim', to }),
    reorder: (toIndex: number) =>
      dispatch({ action: 'reorder', toIndex }),

    header: (key: string, value: string) =>
      dispatch({ action: 'header', key, value }),
    comment: (value: string) =>
      dispatch({ action: 'comment', value }),

  }), [dispatch])
}
