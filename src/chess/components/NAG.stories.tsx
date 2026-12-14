import type { Meta, StoryObj } from '@storybook/react-vite'

import { NAGs } from '../NAG'
import { NAG } from './NAG'
import './move.css'

const commonNags = [1, 2, 3, 4, 5, 6] as const
const allNags = Object.keys(NAGs).map(Number)

function NAGOptions() {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
      <thead>
        <tr>
          <th scope="col" style={{ padding: '0.5rem' }}>Code</th>
          <th scope="col" style={{ padding: '0.5rem' }}>Symbol</th>
          <th scope="col" style={{ padding: '0.5rem' }}>Description</th>
        </tr>
      </thead>
      <tbody>
        {allNags.map(code => {
          const nag = NAGs[code]

          return (
            <tr key={code} style={{ borderTop: '1px solid #ccc' }}>
              <td style={{ padding: '0.5rem' }}>{code}</td>
              <td style={{ padding: '0.5rem' }}>{nag.symbol ? <NAG symbol={code} /> : '—'}</td>
              <td style={{ padding: '0.5rem' }}>{nag.description}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

const meta = {
  title: 'Chess/NAG',
  component: NAG,
  tags: ['autodocs'],
  args: { symbol: 1 },
  argTypes: {
    symbol: {
      control: 'select',
      options: allNags,
      description: 'Numeric PGN annotation glyph (NAG) code.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Displays a PGN Numeric Annotation Glyph and exposes its description as a hover tooltip. The common move annotations use NAG codes 1–6.',
      },
    },
  },
} satisfies Meta<typeof NAG>

export default meta
type Story = StoryObj<typeof meta>

export const GoodMove: Story = {
  args: { symbol: 1 },
}

export const CommonAnnotations: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
      {commonNags.map(symbol => (
        <div key={symbol} style={{ display: 'grid', justifyItems: 'center', gap: '0.25rem' }}>
          <NAG symbol={symbol} />
          <small>{NAGs[symbol].description}</small>
        </div>
      ))}
    </div>
  ),
}

export const AllOptions: Story = {
  render: () => <NAGOptions />,
  parameters: { layout: 'padded' },
}
