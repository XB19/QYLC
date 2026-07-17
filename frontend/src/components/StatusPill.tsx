interface StatusPillProps {
  status: string
  label: string
}

export default function StatusPill({ status, label }: StatusPillProps) {
  return <span className={`status-pill ${status}`}>{label}</span>
}
