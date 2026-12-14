import type { ChildNode, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '../Path';

import { memo } from 'react'
import { samePath } from '../Path';
import { useChessDispatch } from '../hooks/useChessDispatch';

import './move.css'
import { NAG } from './NAG';

export type MoveProps = {
  node: ChildNode<PgnNodeData>
  path: ChessPath
  moveNumber: number
  turn: 'white' | 'black'
  showMoveNumber: boolean
}

export function sameProps(a: MoveProps, b: MoveProps) {
  return a.node === b.node &&
    samePath(a.path, b.path) &&
    a.moveNumber === b.moveNumber &&
    a.turn === b.turn &&
    a.showMoveNumber === b.showMoveNumber
}

function Move({ node, path, moveNumber, turn, showMoveNumber }: MoveProps) {
  const dispatch = useChessDispatch();
  const moveLabel = turn === 'white' ? `${moveNumber}.` : `${moveNumber}...`;

  return (
    <>
      <button type='button' className='move' onClick={() => dispatch({ action: 'select', to: path })}>
        {showMoveNumber && <span className='move-number'>{moveLabel}</span>} {node.data.san}
        {node.data.nags?.map(nag => <NAG key={nag} symbol={nag} />)}
      </button>
      {node.data.comments?.map((comment, index) =>
        <span className='comment' key={`${index}-${comment}`}>{comment}</span>
      )}
    </>
  )
}

export const MemoMove = memo(Move, sameProps);
