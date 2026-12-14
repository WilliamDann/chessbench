import { ChessContext } from "./chess/Context";
import Chessboard from "./chess/components/Chessboard";
import MoveTree from './chess/components/MoveTree'

import "./App.css";

const pgn =
  `
[Event "Oregon Open 2026: Round 1"]
[Site "?"]
[Date "2026.09.13"]
[Round "?"]
[White "William Dann"]
[Black "Victor Diego"]
[Result "1/2-1/2"]
[Orientation "white"]
[Variant "Standard"]
[ECO "C54"]
[Opening "Italian Game: Classical Variation, Greco Gambit, Modern Line"]
[StudyName "Oregon Open 2026"]
[ChapterName "Round 1"]
[ChapterURL "https://lichess.org/study/9XJJ93Lr/xVWDYnLf"]
[Annotator "https://lichess.org/@/takes_takes_takes"]
[UTCDate "2026.09.13"]
[UTCTime "04:42:45"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. e5 d5  (6... Nh5 {[%eval +4.47] }  7. Ng5 {[%eval +4.28] })  (6... Ng4 {[%eval +1.22] }  7. cxd4)  (6... Ne4 {[%eval +1.73] }  7. Bd5)  (6... Ng8  ) 7. Bb5 Ne4 8. cxd4 Bb6 9. Nc3 O-O 10. Be3 Bg4 11. h3! {Is an important detail.}  (11. Qb3  Bxf3 12. gxf3)  (11. Qc2  Bf5 12. Qb3 Ne7  (12... Na5  13. Qxd5 Qe7 {[%eval -1.61] } 14. O-O {[%eval -6.97] } c6 {[%eval -7.29] })) Bh5 12. Qc2 Bg6 13. Qb3 Ne7 {This was where my memorized theory ended.} 14. Nh4 c6 {[%eval +0.11] } 15. Nxg6?!  (15. Be2  Nf5 16. Nxf5 Bxf5 17. O-O) hxg6 16. Bd3 Nf5 17. Bxe4 dxe4 18. O-O  (18. O-O-O  Nxd4 19. Qc4 c5 20. Nxe4) Nxd4 19. Bxd4 Qxd4 20. e6 Rae8 21. exf7+ Rxf7 22. Rad1 Qf6 23. Rd7 {[%eval -4.95] } Re7 {[%eval -2.17] }  (23... Bxf2+ {[%eval -4.98] }  24. Kh1 {[%eval -5.02] } e3 {[%eval -4.85] } 25. Rxf7 {[%eval -5.20] } Qxf7 {[%eval -5.24] }) 24. Rxe7 {[%eval -2.24] } Qxe7 {[%eval -1.80] } 25. Nd1 {[%eval -2.28] } Kh7 {[%eval -1.73] } 26. Ne3 {[%eval -2.18] } Rf6 27. Ng4 Re6 28. Ne3 Rd6 29. Rd1 Bxe3 30. fxe3 Rxd1+ 31. Qxd1 Qc5 32. Qe1 Qg5 33. Qc3 c5 34. Qe1 b5 35. Qf2 c4 36. Qd2 Qc5 37. Qe1 Kg8 38. Qd2 Kh7 39. Qe1 Qg5 40. Qd2 Qe5 41. Qe1 g5 42. Qd2 Qc5 43. Qe2 Kg6 44. a3 a6 45. Kf2 Kf6 46. Qd2 Qe5 47. Qd8+ Kg6 48. Qd2 Kf7 49. Qd7+ Kg6 50. Qd2 Qc5 51. Qd7 Qe5 52. Qd2 Qc5 53. Qd7 Qe5 54. Qd2 {Draw by Repetition. Black was very low on time throughout this ending.} 1/2-1/2
  `;

function App() {
  return (
    <main className="app-layout">
      <ChessContext pgn={pgn}>
        <section className="board-panel" aria-label="Chess board">
          <Chessboard />
        </section>
        <aside className="move-tree-panel" aria-label="Move tree">
          <MoveTree />
        </aside>
      </ChessContext>
    </main>
  );
}

export default App;
