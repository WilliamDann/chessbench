import type { ChildNode, PgnNodeData } from 'chessops/pgn'
import type { KeyboardEvent, ReactNode } from 'react'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { NAGs } from '../NAG'
import { useChessDispatch } from '../hooks/useChessDispatch'

import './move.css'
import './context-menu.css'

const MOVE_NAGS = [1, 2, 3, 4, 5, 6] as const
const POSITION_NAGS = [10, 14, 15, 16, 17, 18, 19, 13] as const
const VIEWPORT_MARGIN = 8

export type MoveContextMenuProps = {
  x: number
  y: number
  node: ChildNode<PgnNodeData>
  onClose: () => void
}

export function toggleNag(
  current: number[] | undefined,
  code: number,
  group: readonly number[],
): number[] | undefined {
  const existing = current ?? []
  const next = existing.includes(code)
    ? existing.filter(nag => nag !== code)
    : [...existing.filter(nag => !group.includes(nag)), code].sort((a, b) => a - b)

  return next.length > 0 ? next : undefined
}

function MenuIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="move-context-menu__icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function ClearIcon() {
  return (
    <MenuIcon>
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </MenuIcon>
  )
}

function TrimBeforeIcon() {
  return (
    <MenuIcon>
      <path d="M12.5 3.5v9" />
      <path d="M9.5 8H3" />
      <path d="M5.75 5.25 3 8l2.75 2.75" />
    </MenuIcon>
  )
}

function DeleteMoveIcon() {
  return (
    <MenuIcon>
      <path d="M3.25 4.5h9.5" />
      <path d="M6 4.5V3.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75V4.5" />
      <path d="M4.5 4.5l.55 7.8a1 1 0 0 0 1 .95h3.9a1 1 0 0 0 1-.95l.55-7.8" />
      <path d="M6.75 7.25v3.5M9.25 7.25v3.5" />
    </MenuIcon>
  )
}

function TrimAfterIcon() {
  return (
    <MenuIcon>
      <path d="M3.5 3.5v9" />
      <path d="M6.5 8H13" />
      <path d="M10.25 5.25 13 8l-2.75 2.75" />
    </MenuIcon>
  )
}

export default function MoveContextMenu({ x, y, node, onClose }: MoveContextMenuProps) {
  const dispatch = useChessDispatch()
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ left: x, top: y })

  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return

    const rect = menu.getBoundingClientRect()
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(x, window.innerWidth - rect.width - VIEWPORT_MARGIN),
    )
    const top = Math.max(
      VIEWPORT_MARGIN,
      Math.min(y, window.innerHeight - rect.height - VIEWPORT_MARGIN),
    )
    setPosition({ left, top })
  }, [x, y])

  useEffect(() => {
    menuRef.current?.focus()
  }, [])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node))
        onClose()
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }

    const handleViewportChange = () => onClose()

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleViewportChange)
    window.addEventListener('scroll', handleViewportChange, true)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('scroll', handleViewportChange, true)
    }
  }, [onClose])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menu = menuRef.current
    if (!menu) return

    const items = Array.from(
      menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)'),
    )
    if (items.length === 0) return

    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement)

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      const next = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length
      items[next]?.focus()
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      const prev = currentIndex <= 0 ? items.length - 1 : currentIndex - 1
      items[prev]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    }
  }

  const currentNags = node.data.nags
  const hasNags = Boolean(currentNags?.length)
  const hasChildren = node.children.length > 0

  const handleToggleNag = (code: number, group: readonly number[]) => {
    dispatch({
      action: 'update',
      data: { nags: toggleNag(currentNags, code, group) },
    })
  }

  const handleClearNags = () => {
    dispatch({ action: 'update', data: { nags: undefined } })
    onClose()
  }

  const handleTrim = (to?: 'start' | 'end') => {
    dispatch({ action: 'trim', to })
    onClose()
  }

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      aria-label={`Actions for ${node.data.san}`}
      className="move-context-menu"
      style={{ left: position.left, top: position.top }}
      onKeyDown={handleKeyDown}
      onContextMenu={event => event.preventDefault()}
    >
      <div role="none" className="move-context-menu__nags">
        <div role="group" aria-label="Move annotations" className="move-context-menu__nag-row">
          {MOVE_NAGS.map(code => {
            const nag = NAGs[code]
            const active = currentNags?.includes(code) ?? false
            return (
              <button
                key={code}
                type="button"
                role="menuitemcheckbox"
                aria-checked={active}
                aria-label={nag.description}
                title={nag.description}
                className="move-context-menu__nag"
                onClick={() => handleToggleNag(code, MOVE_NAGS)}
              >
                <span className={nag.className}>{nag.symbol}</span>
              </button>
            )
          })}
        </div>

        <div role="group" aria-label="Position annotations" className="move-context-menu__nag-row">
          {POSITION_NAGS.map(code => {
            const nag = NAGs[code]
            const active = currentNags?.includes(code) ?? false
            return (
              <button
                key={code}
                type="button"
                role="menuitemcheckbox"
                aria-checked={active}
                aria-label={nag.description}
                title={nag.description}
                className="move-context-menu__nag"
                onClick={() => handleToggleNag(code, POSITION_NAGS)}
              >
                <span className={nag.className}>{nag.symbol}</span>
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        role="menuitem"
        className="move-context-menu__item"
        disabled={!hasNags}
        onClick={handleClearNags}
      >
        <ClearIcon />
        <span>Clear annotations</span>
      </button>

      <div role="separator" className="move-context-menu__separator" />

      <button
        type="button"
        role="menuitem"
        className="move-context-menu__item"
        onClick={() => handleTrim('start')}
      >
        <TrimBeforeIcon />
        <span>Trim before</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="move-context-menu__item"
        onClick={() => handleTrim()}
      >
        <DeleteMoveIcon />
        <span>Delete move</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="move-context-menu__item"
        disabled={!hasChildren}
        onClick={() => handleTrim('end')}
      >
        <TrimAfterIcon />
        <span>Trim after</span>
      </button>
    </div>,
    document.body,
  )
}
