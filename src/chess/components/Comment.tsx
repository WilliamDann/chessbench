
import { memo } from 'react'
import './comment.css'

type Props = {
  text: string
}

export function Comment({ text }: Props) {

  return (
    <div className="comment">
      {text}
    </div>
  )
}

export default memo(Comment);
