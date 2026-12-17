import type { Node as ProsemirrorNode } from 'prosemirror-model'

import { DOMSerializer } from 'prosemirror-model'
import { defaultMarkdownParser, defaultMarkdownSerializer, schema as commentSchema } from 'prosemirror-markdown'

export { commentSchema }

const emptyDoc = commentSchema.topNodeType.create(null, commentSchema.nodes.paragraph.create())

/** parses a markdown comment into a ProseMirror document */
export function parseComment(text: string): ProsemirrorNode {
  const trimmed = text.trim()
  return trimmed ? defaultMarkdownParser.parse(trimmed) : emptyDoc
}

/** serializes a ProseMirror document back to markdown */
export function serializeComment(doc: ProsemirrorNode): string {
  return defaultMarkdownSerializer.serialize(doc).trim()
}

/** renders a markdown comment to DOM using the comment schema */
export function renderCommentDOM(text: string): HTMLElement | DocumentFragment {
  return DOMSerializer.fromSchema(commentSchema).serializeFragment(parseComment(text).content)
}
