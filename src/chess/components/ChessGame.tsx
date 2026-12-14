import { ChessContext } from "../Context";
import Chessboard from "./Chessboard";
import MoveTree from "./MoveTree";

import "./ChessGame.css";

type ChessGameProps = {
  pgn?: string;
};

/** Displays a chessboard and its synchronized move tree for a PGN game. */
export default function ChessGame({ pgn }: ChessGameProps) {
  return (
    <ChessContext pgn={pgn}>
      <main className="chess-game">
        <section className="chess-game__board" aria-label="Chess board">
          <Chessboard />
        </section>
        <aside className="chess-game__move-tree" aria-label="Move tree">
          <MoveTree />
        </aside>
      </main>
    </ChessContext>
  );
}
