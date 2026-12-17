import { memo, useState } from 'react'

import CommentInput from './CommentInput'
import CommentView from './CommentView'

type Props = {
  text: string
  onSave?: (text: string) => void
}

export function Comment({ text, onSave }: Props) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <CommentInput
        text={text}
        onCancel={() => setEditing(false)}
        onSave={(nextText) => {
          onSave?.(nextText)
          setEditing(false)
        }}
      />
    )
  }

  return <CommentView text={text} onEdit={() => setEditing(true)} />
}

export default memo(Comment)
