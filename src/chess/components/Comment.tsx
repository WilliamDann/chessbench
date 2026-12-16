
type Props = {
  text: string
}

export default function Comment({ text }: Props) {

  return (
    <div className="comment">
      {text}
    </div>
  )
}
