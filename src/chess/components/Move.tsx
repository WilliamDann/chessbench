import type { ChildNode, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from '../Path';

import { memo, useState } from 'react'
import { samePath } from '../Path';
import { useChessDispatch } from '../hooks/useChessDispatch';

import { NAG } from './NAG';
import Comment from './Comment'
import CommentInput from './CommentInput'

import './move.css'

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
  const [addingComment, setAddingComment] = useState(false);
  const moveLabel = turn === 'white' ? `${moveNumber}.` : `${moveNumber}...`;

  const saveComment = (idx: number, nextText: string) => {
    const comments = [...(node.data.comments ?? [])]
    if (nextText) {
      comments[idx] = nextText
    } else {
      comments.splice(idx, 1)
    }

    dispatch({
      action: 'update',
      path,
      data: { comments: comments.length ? comments : undefined },
    })
  }

  const addComment = (nextText: string) => {
    setAddingComment(false)
    if (!nextText) return

    dispatch({
      action: 'update',
      path,
      data: { comments: [nextText, ...(node.data.comments ?? [])] },
    })
  }

  return (
    <>
      <button type='button' className='move' onClick={() => dispatch({ action: 'select', to: path })}>
        {showMoveNumber && <span className='move-number'>{moveLabel}</span>} {node.data.san}
        {node.data.nags?.map(nag => <NAG key={nag} symbol={nag} />)}
      </button>
      {!addingComment && (
        <button
          type='button'
          className='move-comment-cursor'
          aria-label={`Add comment after ${node.data.san}`}
          title='Add comment'
          onClick={() => setAddingComment(true)}
        />
      )}
      {addingComment && (
        <CommentInput
          text=''
          onSave={addComment}
          onCancel={() => setAddingComment(false)}
        />
      )}
      {node.data.comments?.map((text, idx) => (
        <Comment key={`${idx}`} text={text} onSave={(nextText) => saveComment(idx, nextText)} />
      ))}
    </>
  )
}

export const MemoMove = memo(Move, sameProps);
