import ChessGame from "./chess/components/ChessGame";
import { samplePgn } from "./chess/samplePgn";

import "./App.css";

function App() {
  return <ChessGame pgn={samplePgn} />;
}

export default App;
