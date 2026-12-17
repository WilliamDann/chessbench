import type { ChessPath } from '../Path'

import { useState } from 'react'
import { useChessDispatch } from '../hooks/useChessDispatch'

import Comment from './Comment'
import CommentInput from './CommentInput'

import './comment.css'

type Props = {
  comments?: string[]
  path: ChessPath
  addLabel: string
}

export function Comments({ comments, path, addLabel }: Props) {
  const dispatch = useChessDispatch()
  const [adding, setAdding] = useState(false)

  const saveComment = (idx: number, nextText: string) => {
    const nextComments = [...(comments ?? [])]
    if (nextText) {
      nextComments[idx] = nextText
    } else {
      nextComments.splice(idx, 1)
    }

    dispatch({
      action: 'update',
      path,
      data: { comments: nextComments.length ? nextComments : undefined },
    })
  }

  const addComment = (nextText: string) => {
    setAdding(false)
    if (!nextText) return

    dispatch({
      action: 'update',
      path,
      data: { comments: [nextText, ...(comments ?? [])] },
    })
  }

  return (
    <>
      {!adding && (
        <button
          type="button"
          className="move-comment-cursor"
          aria-label={addLabel}
          title="Add comment"
          onClick={() => setAdding(true)}
        />
      )}
      {adding && (
        <CommentInput
          text=""
          onSave={addComment}
          onCancel={() => setAdding(false)}
        />
      )}
      {comments?.map((text, idx) => (
        <Comment key={`${idx}`} text={text} onSave={(nextText) => saveComment(idx, nextText)} />
      ))}
    </>
  )
}

export default Comments
