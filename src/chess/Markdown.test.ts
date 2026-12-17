import { expect, test } from 'vitest'
import { parseComment, serializeComment } from './Markdown'

const roundTrip = (text: string) => serializeComment(parseComment(text))

test('plain text round-trips unchanged', () => {
  expect(roundTrip('e4 is best')).toBe('e4 is best')
})

test('emphasis, code and links round-trip', () => {
  expect(roundTrip('**bold** and *italic*')).toBe('**bold** and *italic*')
  expect(roundTrip('`code`')).toBe('`code`')
  expect(roundTrip('[lichess](https://lichess.org)')).toBe('[lichess](https://lichess.org)')
})

test('blocks round-trip', () => {
  expect(roundTrip('- one\n- two')).toBe('* one\n* two')
  expect(roundTrip('> quoted')).toBe('> quoted')
})

test('comments that look like move numbers are preserved', () => {
  expect(roundTrip('1. e4 is best')).toBe('1. e4 is best')
})

test('empty comments are an empty paragraph', () => {
  expect(serializeComment(parseComment(''))).toBe('')
  expect(parseComment('').childCount).toBe(1)
})
