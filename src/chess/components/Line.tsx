import { memo } from "react";
import { MemoMove as Move, sameProps as sameMoveProps } from "./Move";
import type { MoveProps } from "./Move";


type MoveVariation = MoveProps;
type Props = MoveProps & {
  variations?: MoveVariation[]
}

function sameProps(a: MoveVariation[] = [], b: MoveVariation[] = []) {
  return a.length === b.length && a.every((variation, index) =>
    sameMoveProps(variation, b[index]!)
  )
}

function MoveTreeVariation({ node, path, moveNumber, turn, showMoveNumber }: MoveVariation) {
  return (
    <div className="variation">
      <MemoMoveTreeLine
        node={node}
        path={path}
        moveNumber={moveNumber}
        turn={turn}
        showMoveNumber={showMoveNumber}
      />
    </div>
  )
}

const MemoMoveTreeVariation = memo(MoveTreeVariation, sameMoveProps);
function nextMove(moveNumber: number, turn: MoveProps['turn']) {
  return turn === 'white'
    ? { moveNumber, turn: 'black' as const }
    : { moveNumber: moveNumber + 1, turn: 'white' as const }
}

function MoveTreeLine({ node, path, moveNumber, turn, showMoveNumber, variations = [] }: Props) {
  const [mainlineChild, ...childVariations] = node.children
  const followingMove = nextMove(moveNumber, turn)

  return (
    <>
      <Move
        path={path}
        node={node}
        moveNumber={moveNumber}
        turn={turn}
        showMoveNumber={showMoveNumber}
      />

      {variations.map(({ node: variation, path: variationPath }) =>
        <MemoMoveTreeVariation
          key={variationPath.join(',')}
          path={variationPath}
          node={variation}
          moveNumber={moveNumber}
          turn={turn}
          showMoveNumber
        />
      )}

      {childVariations.map((variation, index) =>
        <MemoMoveTreeVariation
          key={[...path, index + 1].join(',')}
          path={[...path, index + 1]}
          node={variation}
          {...followingMove}
          showMoveNumber
        />
      )}

      {mainlineChild && <MemoMoveTreeLine
        path={[...path, 0]}
        node={mainlineChild}
        {...followingMove}
        showMoveNumber={followingMove.turn === 'white'}
      />}
    </>
  )
}

export const MemoMoveTreeLine = memo(MoveTreeLine, (previous, next) =>
  sameMoveProps(previous, next) &&
  sameProps(previous.variations, next.variations)
)
