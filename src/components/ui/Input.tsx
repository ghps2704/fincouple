import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  prefix?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, prefix, className = '', id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefix && (
            <span className="absolute left-3 text-sm text-slate-400 select-none pointer-events-none">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full bg-slate-50 dark:bg-base border rounded-lg px-3 py-2 text-sm
              text-slate-800 dark:text-slate-100
              placeholder-slate-400 dark:placeholder-muted
              focus:outline-none focus:ring-2 transition-colors duration-150
              ${error
                ? 'border-expense/60 focus:ring-expense/30 dark:border-expense/60'
                : 'border-border-light dark:border-border focus:ring-savings/40 focus:border-savings/50'
              }
              ${prefix ? 'pl-8' : ''}
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-expense">{error}</p>}
        {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
