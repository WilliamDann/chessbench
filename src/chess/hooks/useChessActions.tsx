import type { Move, Position } from 'chessops'
import type { Game, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '../Path'

import { ChildNode, defaultGame, setStartingPosition } from 'chessops/pgn'
import { useMemo } from 'react'
import { getSelected } from '../Path'
import { useChessDispatch } from './useChessDispatch'
import { useChessState } from './useChessState'

export function useChessActions() {
  const dispatch = useChessDispatch()
  const state = useChessState()

  return useMemo(() => {
    const appendComment = (value: string) => {
      const { game, node } = getSelected(state)
      const comments = node instanceof ChildNode ? node.data.comments : game.comments

      dispatch({
        action: 'update',
        data: { comments: [...(comments ?? []), value] },
      })
    }

    return ({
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

      trimBefore: () =>
        dispatch({ action: 'trim', to: 'start' }),
      trimAfter: () =>
        dispatch({ action: 'trim', to: 'end' }),

      reorder: (toIndex: number) =>
        dispatch({ action: 'reorder', toIndex }),

      header: (key: string, value: string | undefined) =>
        dispatch({ action: 'header', key, value }),
      update: (data: Partial<PgnNodeData>) =>
        dispatch({ action: 'update', data }),
      comment: (value: string) =>
        dispatch({ action: 'update', data: { comments: [value] } }),
      command: (value: string) =>
        appendComment(value),
      nags: (values: number[]) =>
        dispatch({ action: 'update', data: { nags: values } }),

    })
  }, [dispatch, state])
}
