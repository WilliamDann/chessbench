import type { ChessState } from "../State";
import type { ChessActionOf } from "./Reducer";

export function addGame(state: ChessState, action: ChessActionOf<'addGame'>): ChessState {
  return { ...state, pgn: [...state.pgn, action.game] }
}

export function addGames(state: ChessState, action: ChessActionOf<'addGames'>): ChessState {
  return { ...state, pgn: [...state.pgn, ...action.games] }
}
