import { NAGs } from "../NAG";

import "./move.css";

type Props = {
  symbol: number
}

export function NAG({ symbol }: Props) {
  const nag = NAGs[symbol];

  return (
    <span className={nag.className} title={nag.description}>{nag.symbol}</span>
  )
}
