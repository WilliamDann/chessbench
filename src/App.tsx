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
[Variant "Standard"]
[ECO "C54"]
[Opening "Italian Game: Classical Variation, Greco Gambit, Modern Line"]
[StudyName "Oregon Open 2026"]
[ChapterName "Round 1"]
[ChapterURL "https://lichess.org/study/9XJJ93Lr/xVWDYnLf"]
[Annotator "https://lichess.org/@/takes_takes_takes"]
[UTCDate "2026.09.13"]
[UTCTime "04:42:45"]
[Orientation "white"]

1. e4 { I'm playing the White Pieces here, looking to open the event strong.

 } e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. e5 { 

Scotch Gambit. 
White is trying to destabilize the black knight on f6. There is only one way to keep it active:

 } d5 $1 { Making a square for the knight on e4. This is the only move. } ( 6... Ng4 $2 7. cxd4 $16 { White gets total control over the center of the board. } ) ( 6... Nh5 $2 7. Ng5 $1 $18 { attacks the trapped knight on h5, and the f7 square. } ) ( 6... Ne4 $2 { This knight is trapped. } 7. Bd5 $1 $16 { Black has some tricks but they're not going to work. } ) ( 6... Ng8 $2 { Isn't losing anything, but it's just sad. } 7. cxd4 $18 ) 7. Bb5 Ne4 { To go here is why black played ...d5. } 8. cxd4 Bb6 9. Nc3 O-O 10. Be3 { 

Black's goal in this position is simple: Win the d4 pawn. All of black's play from here will be based on that theme.

 } Bg4 { Indirectly attacks the tender d4 pawn, as if the knight captures on d4 the queen can be captured by the bishop. This is called a Pin.

 } 11. h3 $1 { An important detail. } ( 11. Qc2 $6 11... Bf5 12. Qb3 { (as happened in the game, but without h3) } Na5 $1 13. Qxd5 Qe7 $1 { the white queen is trapped on d5! Playing h3 pushes the bishop away from it's current diagonal. This allows white to play Qd7, meaning it's not trapped in this line. That is the point of 11. h3. } ) 11... Bh5 12. Qc2 Bg6 13. Qb3 { Counter-attacking d5 to force a knight retreat, reducing pressure on d5.

 } Ne7 14. Nh4 c6 { This was my last move of prepared and memorized theory.

 } 15. Nxg6 $6 { I had some vauge memory of this move, and I made it like I knew it all along. I was rightly unsure this was good. In the future, I should be more honest with myself of if what I remember is really theory!  } ( 15. Be2 { was better, black will be able to put a knight on f5 with Nh4 knight gone! This means it's easier for my d4 pawn to live. } Nf5 16. Nxf5 Bxf5 17. O-O $14 { and white is doing okay.

 } ) 15... hxg6 16. Bd3 Nf5 { Continuing the siege on d4. } 17. Bxe4 dxe4 18. O-O $2 { Leaving the d4 pawn out to dry. } ( 18. O-O-O $1 18... Nxd4 19. Qc4 c5 20. Nxe4 { would have maintained material equality, even if I did lose the d-pawn. } ) 18... Nxd4 19. Bxd4 Qxd4 $17 { Black was successful in their siege of d4. Things don't look so good for me from here.


 } 20. e6 { Aiming to complicate matters by attacking black's king. } Rae8 21. exf7+ Rxf7 22. Rad1 Qf6 23. Rd7 { This was a bluff, black can win on the spot:

 } Re7 $2 ( 23... Bxf2+ $1 24. Kh1 e3 25. Rxf7 Qxf7 $19 { The black e-pawn will become a queen and end the game. } ) 24. Rxe7 Qxe7 25. Nd1 Kh7 26. Ne3 Rf6 27. Ng4 Re6 28. Ne3 Rd6 29. Rd1 Bxe3 30. fxe3 Rxd1+ 31. Qxd1 Qc5 { I had some hope now. Queen endgames are very hard to win without a passed pawn. If white is able to reach the same position three times, the game can be declared a draw. My opponent, who was quite low on time, let this happen.

 } 32. Qe1 Qg5 33. Qc3 c5 34. Qe1 b5 35. Qf2 c4 36. Qd2 Qc5 37. Qe1 Kg8 38. Qd2 Kh7 39. Qe1 Qg5 40. Qd2 Qe5 41. Qe1 g5 42. Qd2 Qc5 43. Qe2 Kg6 44. a3 a6 45. Kf2 Kf6 46. Qd2 Qe5 47. Qd8+ Kg6 48. Qd2 Kf7 49. Qd7+ Kg6 50. Qd2 Qc5 51. Qd7 Qe5 52. Qd2 Qc5 53. Qd7 Qe5 54. Qd2 { Draw by Repetition. Black was very low on time throughout this ending. } 1/2-1/2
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
