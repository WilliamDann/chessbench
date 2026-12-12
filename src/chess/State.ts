import { defaultGame, parsePgn } from 'chessops/pgn'
import type { Game, PgnNodeData } from 'chessops/pgn'
import type { ChessPath } from './Path.ts'

export type ChessState = {
  pgn: Game<PgnNodeData>[];
  cursor: ChessPath;
}

export function createChessState(pgn?: string): ChessState {
  const games = pgn ? parsePgn(pgn) : [];
  return {
    pgn: games.length > 0 ? games : [defaultGame()],
    cursor: [0],
  };
}
