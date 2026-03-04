import { SelectHTMLAttributes, forwardRef } from 'react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, className = '', id, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`
            w-full bg-slate-50 dark:bg-base border rounded-lg px-3 py-2 text-sm
            text-slate-800 dark:text-slate-100
            focus:outline-none focus:ring-2 transition-colors duration-150 cursor-pointer
            ${error
              ? 'border-expense/60 focus:ring-expense/30'
              : 'border-border-light dark:border-border focus:ring-savings/40 focus:border-savings/50'
            }
            ${className}
          `}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-expense">{error}</p>}
      </div>
    )
  },
)

Select.displayName = 'Select'
