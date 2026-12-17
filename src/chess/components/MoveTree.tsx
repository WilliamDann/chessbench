import type { MouseEvent } from "react";

import { ChildNode, startingPosition } from "chessops/pgn";
import { useCallback, useState } from "react";

import { useChessDispatch } from "../hooks/useChessDispatch";
import useSelected from "../hooks/useSelected";
import { useChessState } from "../hooks/useChessState";

import Comments from "./Comments";
import { MemoMoveTreeLine } from "./Line";
import MoveContextMenu from "./MoveContextMenu";

import './tree.css'

function parseDataPath(raw: string): number[] | null {
  const parts = raw.split(',').map(Number);
  return parts.length >= 2 && parts.every(Number.isInteger) ? parts : null;
}

export default function MoveTree() {
  const { cursor } = useChessState();
  const { game, node } = useSelected();
  const dispatch = useChessDispatch();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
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

  const closeMenu = useCallback(() => setMenu(null), []);

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    const moveElement = (event.target as HTMLElement).closest<HTMLElement>('.move[data-path]');
    if (!moveElement) {
      setMenu(null);
      return;
    }

    const path = parseDataPath(moveElement.dataset.path ?? '');
    if (!path) return;

    event.preventDefault();
    dispatch({ action: 'select', to: path });
    setMenu({ x: event.clientX, y: event.clientY });
  };

  return (
    <div className='move-tree' onContextMenu={handleContextMenu}>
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
      {menu && node instanceof ChildNode && (
        <MoveContextMenu
          x={menu.x}
          y={menu.y}
          node={node}
          onClose={closeMenu}
        />
      )}
    </div>
  )
}
