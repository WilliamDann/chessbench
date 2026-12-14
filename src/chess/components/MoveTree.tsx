import { startingPosition } from "chessops/pgn";

import useSelected from "../hooks/useSelected";

import { MemoMoveTreeLine } from "./Line";
import { useChessState } from "../hooks/useChessState";

import './tree.css'

export default function MoveTree() {
  const { cursor } = useChessState();
  const { game } = useSelected();
  const [mainline, ...variations] = game.moves.children;
  const initialPosition = startingPosition(game.headers);
  if (initialPosition.isErr)
    throw initialPosition.error;

  const initialMove = {
    moveNumber: initialPosition.value.fullmoves,
    turn: initialPosition.value.turn,
    showMoveNumber: true,
  };

  return (
    <div className='move-tree'>
      {mainline && <MemoMoveTreeLine
        path={[cursor[0], 0]}
        node={mainline}
        {...initialMove}
        variations={variations.map((node, index) => ({
          node,
          path: [cursor[0], index + 1],
          ...initialMove,
        }))}
      />}
    </div>
  )
}
