import { RelayWordmark } from '@/components/shared/Brand'

interface AppHeaderProps {
  surface: string
  actions?: React.ReactNode
}

export function AppHeader({ surface, actions }: AppHeaderProps) {
  return (
    <header className="bg-surface border-b border-line h-14 px-4 sm:px-5 flex items-center gap-3 shrink-0 sticky top-0 z-(--z-sticky)">
      <RelayWordmark surface={surface} size={26} />
      {actions && <div className="ml-auto flex items-center gap-3">{actions}</div>}
    </header>
  )
}
