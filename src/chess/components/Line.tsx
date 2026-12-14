import type { ChildNode, PgnNodeData } from "chessops/pgn";
import type { ChessPath } from "../Path";

import { memo } from "react";
import { MemoMove as Move, sameProps as sameMoveProps } from "./Move";


type MoveVariation = {
  node: ChildNode<PgnNodeData>
  path: ChessPath
}
type Props = {
  node: ChildNode<PgnNodeData>
  path: ChessPath,
  variations?: MoveVariation[]
}

function sameProps(a: MoveVariation[] = [], b: MoveVariation[] = []) {
  return a.length === b.length && a.every((variation, index) =>
    sameMoveProps(variation, b[index]!)
  )
}

function MoveTreeVariation({ node, path }: MoveVariation) {
  return (
    <div className="variation">
      <MemoMoveTreeLine node={node} path={path} />
    </div>
  )
}

const MemoMoveTreeVariation = memo(MoveTreeVariation, sameMoveProps);
function MoveTreeLine({ node, path, variations = [] }: Props) {
  const [mainlineChild, ...childVariations] = node.children

  return (
    <>
      <Move path={path} node={node} />

      {variations.map(({ node: variation, path: variationPath }) =>
        <MemoMoveTreeVariation
          key={variationPath.join(',')}
          path={variationPath}
          node={variation}
        />
      )}

      {childVariations.map((variation, index) =>
        <MemoMoveTreeVariation
          key={[...path, index + 1].join(',')}
          path={[...path, index + 1]}
          node={variation}
        />
      )}

      {mainlineChild && <MemoMoveTreeLine path={[...path, 0]} node={mainlineChild} />}
    </>
  )
}

export const MemoMoveTreeLine = memo(MoveTreeLine, (previous, next) =>
  sameMoveProps(previous, next) &&
  sameProps(previous.variations, next.variations)
)
