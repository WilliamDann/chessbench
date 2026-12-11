import type { Selected } from '../Path';

import { useMemo } from 'react';
import { getSelectedGame, getSelectedPosition } from '../Path';
import { useChessState } from './useChessState';

/** react hook for the currently selected chess game */
export default function useSelected(): Selected {
  const state = useChessState();

  return useMemo(
    () => {
      const { position: start, game } = getSelectedGame(state);
      const { node, position } = getSelectedPosition(start, game.moves, state.cursor.slice(1));

      return { game, position, node }
    },
    [state]
  )
}
