import { exampleSetup } from 'prosemirror-example-setup'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { useEffect, useRef } from 'react'

import { commentSchema, parseComment, serializeComment } from '../Markdown'

import 'prosemirror-gapcursor/style/gapcursor.css'
import 'prosemirror-menu/style/menu.css'
import 'prosemirror-example-setup/style/style.css'
import 'prosemirror-view/style/prosemirror.css'
import './comment.css'

type Props = {
  text: string
  onSave: (nextText: string) => void
  onCancel: () => void
}

export function CommentInput({ text, onSave, onCancel }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  useEffect(() => {
    const view = new EditorView(mountRef.current!, {
      state: EditorState.create({
        doc: parseComment(text),
        plugins: exampleSetup({ schema: commentSchema }),
      }),
    })
    viewRef.current = view
    view.focus()

    return () => {
      viewRef.current = null
      view.destroy()
    }
    // initialize once when entering edit mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = () => {
    const view = viewRef.current
    if (!view) return

    onSave(serializeComment(view.state.doc))
  }

  return (
    <div className="comment-editor">
      <div ref={mountRef} />
      <div className="comment-editor__actions">
        <button type="button" className="comment-editor__button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="comment-editor__button" onClick={save}>
          Save
        </button>
      </div>
    </div>
  )
}

export default CommentInput
