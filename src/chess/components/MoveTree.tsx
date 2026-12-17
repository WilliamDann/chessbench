import { startingPosition } from "chessops/pgn";

import useSelected from "../hooks/useSelected";
import { useChessState } from "../hooks/useChessState";

import Comments from "./Comments";
import { MemoMoveTreeLine } from "./Line";

import './tree.css'

export default function MoveTree() {
  const { cursor } = useChessState();
  const { game } = useSelected();
  const gameIndex = cursor[0];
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
      <Comments
        key={gameIndex}
        comments={game.comments}
        path={[gameIndex]}
        addLabel='Add comment at start of game'
      />
      {mainline && <MemoMoveTreeLine
        path={[gameIndex, 0]}
        node={mainline}
        {...initialMove}
        variations={variations.map((node, index) => ({
          node,
          path: [gameIndex, index + 1],
          ...initialMove,
        }))}
      />}
    </div>
  )
}
