import type { Api } from '@lichess-org/chessground/api'
import type { Config } from '@lichess-org/chessground/config'
import type { Key, MoveMetadata } from '@lichess-org/chessground/types'

import { useEffect, useRef } from 'react'
import { Chess } from 'chessops'
import { parseFen } from 'chessops/fen'
import { chessgroundDests } from 'chessops/compat'
import { Chessground as CG } from '@lichess-org/chessground'

import '@lichess-org/chessground/assets/chessground.base.css'
import '@lichess-org/chessground/assets/chessground.brown.css'
import '@lichess-org/chessground/assets/chessground.cburnett.css'
import './Chessground.css'

type Props = {
  fen: string;
  config: Config

  onMove: (origin: Key, dest: Key, meta: MoveMetadata) => void;
}

/** react wrapper for Chessground board
 *    no game state is stored here, it's just a board. see ChessContext for that!
 * */
export default function Chessground({ fen, config, onMove }: Props) {
  const api = useRef<Api | null>(null);
  const div = useRef<HTMLDivElement | null>(null);

  const createApi = () => {
    if (!div.current)
      return;

    const cg = CG(div.current, config);
    api.current = cg;

    return () => {
      cg.destroy();
      api.current = null;
    }
  };

  const update = () => {
    const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap()
    const dests = chessgroundDests(pos)

    api.current?.set({
      ...config,
      fen: fen,
      turnColor: pos.turn,

      movable: {
        ...config.movable,
        dests: dests,
        color: pos.turn,
        events: { after: (origin, destination, metadata) => onMove(origin, destination, metadata) }
      }
    })

  }

  useEffect(createApi, []);
  useEffect(update, [fen, config, onMove]);

  const clearBounds = () => {
    api.current?.state.dom.bounds.clear();
  };

  return (
    <div
      className="chessground"
      onMouseDownCapture={clearBounds}
      onTouchStartCapture={clearBounds}
    >
      <div className="chessground__stage">
        <div className="chessground__board" ref={div} />
      </div>
    </div>
  )
}
