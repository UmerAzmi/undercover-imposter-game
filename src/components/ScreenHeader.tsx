import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useT } from '../i18n/LocaleProvider'
import { Tooltip } from './Tooltip'

type Props = {
  title: string
  onBack: () => void
  rightSlot?: ReactNode
}

export function ScreenHeader({ title, onBack, rightSlot }: Props) {
  const t = useT()
  return (
    <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center py-2.5 gap-2 shrink-0">
      <Tooltip content={t('common.back')} position="bottom" align="start">
        <button
          type="button"
          onClick={onBack}
          className="h-10 w-10 rounded-full bg-card/80 border border-line/80 flex items-center justify-center text-fg/85 hover:text-fg hover:border-accent/40 hover:bg-surface active:scale-95 press-ios shadow-sm"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="w-5 h-5 -ml-0.5" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </Tooltip>
      <h2 className="font-display text-base sm:text-lg font-bold text-center truncate text-fg tracking-tight">
        {title}
      </h2>
      <div className="flex items-center justify-end">{rightSlot ?? <span aria-hidden />}</div>
    </div>
  )
}
