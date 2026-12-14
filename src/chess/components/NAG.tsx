import { NAGs } from "../NAG";

type Props = {
  symbol: number
}

export function NAG({ symbol }: Props) {
  const nag = NAGs[symbol];

  return (
    <span className={nag.className} title={nag.description}>{nag.symbol}</span>
  )
}
