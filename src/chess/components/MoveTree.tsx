import useSelected from "../hooks/useSelected";

import { MemoMoveTreeLine } from "./Line";
import { useChessState } from "../hooks/useChessState";

import './tree.css'

export default function MoveTree() {
  const { cursor } = useChessState();
  const { game } = useSelected();
  const [mainline, ...variations] = game.moves.children;

  return (
    <div className='move-tree'>
      {mainline && <MemoMoveTreeLine
        path={[cursor[0], 0]}
        node={mainline}
        variations={variations.map((node, index) => ({
          node,
          path: [cursor[0], index + 1],
        }))}
      />}
    </div>
  )
}
