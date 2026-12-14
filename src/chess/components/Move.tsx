import type { ChildNode, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '../Path';

import { memo } from 'react'
import { samePath } from '../Path';
import { useChessDispatch } from '../hooks/useChessDispatch';

import './move.css'

type Props = {
  node: ChildNode<PgnNodeData>
  path: ChessPath
}

export function sameProps(a: Props, b: Props) {
  return a.node === b.node && samePath(a.path, b.path)
}

function Move({ node, path }: Props) {
  const dispatch = useChessDispatch();

  return (
    <div className='move' onClick={() => dispatch({ action: 'select', to: path })}>
      {node.data.san}
    </div>
  )
}

export const MemoMove = memo(Move);
