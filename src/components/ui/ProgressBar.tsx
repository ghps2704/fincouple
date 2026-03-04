interface ProgressBarProps {
  value: number  // 0–100
  variant?: 'income' | 'expense' | 'savings' | 'warning'
  size?: 'sm' | 'md'
  showLabel?: boolean
  animated?: boolean
}

const trackClasses = {
  income: 'bg-income',
  expense: 'bg-expense',
  savings: 'bg-savings',
  warning: 'bg-amber-500',
}

export function ProgressBar({
  value,
  variant = 'savings',
  size = 'md',
  showLabel = false,
  animated = false,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex-1 bg-slate-200 dark:bg-base rounded-full overflow-hidden ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${trackClasses[variant]} ${animated ? 'animate-pulse' : ''}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 w-10 text-right shrink-0">
          {clamped.toFixed(0)}%
        </span>
      )}
    </div>
  )
}
