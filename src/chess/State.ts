import type { Game, PgnNodeData } from 'chessops/pgn'

export type ChessState = {
  pgn: Game<PgnNodeData>[];
  cursor: number[];
}
