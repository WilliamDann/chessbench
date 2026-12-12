import type { Move } from "chessops";
import type { Key, MoveMetadata } from "@lichess-org/chessground/types";

import Chessground from "./Chessground";
import useSelected from "../chess/hooks/useSelected";
import { useChessActions } from "../chess/hooks/useChessActions";
import { DefaultConfig } from "../Configs";

import { parseSquare } from "chessops";
import { makeFen } from "chessops/fen";

/** chessboard component; reacts to a ChessContext */
export default function Chessboard() {
  const { position } = useSelected();
  const { addMove } = useChessActions();

  const fen = makeFen((position.toSetup()));
  const config = DefaultConfig;

  if (!config.movable)
    config.movable = {}
  config.movable.free = false;

  const onMove = (from: Key, to: Key, _: MoveMetadata) =>
    addMove({ from: parseSquare(from), to: parseSquare(to) } as Move)

  return <Chessground fen={fen} config={config} onMove={onMove} />
}
