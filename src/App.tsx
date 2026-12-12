import { ChessContext } from "./chess/Context";
import Chessboard from "./chess/components/Chessboard";

import "./App.css";

function App() {
  return (
    <div style={{ width: 600, height: 600 }}>
      <ChessContext>
        <Chessboard />
      </ChessContext>
    </div >
  );
}

export default App;
