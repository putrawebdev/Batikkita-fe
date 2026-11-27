import Ornament from './Ornament'

export default function EmptyState({ title, text, action }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Ornament className="mx-auto mb-6 max-w-[200px]" />
      <h3 className="font-display text-2xl">{title}</h3>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
