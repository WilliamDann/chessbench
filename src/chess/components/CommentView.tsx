import type { MouseEvent } from 'react'

import { useEffect, useRef } from 'react'

import { renderCommentDOM } from '../Markdown'

import './comment.css'

type Props = {
  text: string
  onEdit?: () => void
}

export function CommentView({ text, onEdit }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    hostRef.current?.replaceChildren(renderCommentDOM(text))
  }, [text])

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest('a')) return
    onEdit?.()
  }

  return <div className="comment" ref={hostRef} onClick={handleClick} />
}

export default CommentView
