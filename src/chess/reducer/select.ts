import { ChessState } from "../State";
import { ChessActionOf } from "./Reducer";

export default function select(state: ChessState, action: ChessActionOf<'select'>): ChessState {
  return {
    ...state,
    cursor: action.to
  }
}
