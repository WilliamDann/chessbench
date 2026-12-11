import type { Game, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from './Path.ts'

export type ChessState = {
  pgn: Game<PgnNodeData>[];
  cursor: ChessPath;
}
