import { Check, ChevronDown, ListFilter, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface FilterOption<T extends string> {
  value: T
  label: string
}

interface FilterSelectProps<T extends string> {
  label: string
  value: T
  defaultValue: T
  defaultLabel: string
  options: FilterOption<T>[]
  onChange: (value: T) => void
}

export default function FilterSelect<T extends string>({
  label,
  value,
  defaultValue,
  defaultLabel,
  options,
  onChange,
}: FilterSelectProps<T>) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const active = value !== defaultValue
  const selectedLabel = options.find(option => option.value === value)?.label ?? defaultLabel

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  function select(nextValue: T) {
    onChange(nextValue)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        className={`flex h-8 items-center overflow-hidden rounded-md border transition-colors ${
          active
            ? 'border-accent-bd bg-accent-bg text-brand'
            : 'border-ui-border bg-surface text-fg-muted'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(current => !current)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex h-full items-center gap-2 px-2.5 text-[12px] font-medium hover:text-fg transition-colors"
        >
          <ListFilter size={13} />
          <span className="text-fg-muted">{label}</span>
          <span className={active ? 'text-brand' : 'text-fg'}>{selectedLabel}</span>
          <ChevronDown
            size={13}
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {active && (
          <button
            type="button"
            onClick={() => select(defaultValue)}
            aria-label={`Limpiar filtro ${label}`}
            className="flex h-full w-7 items-center justify-center border-l border-accent-bd text-brand hover:bg-surface-hover transition-colors"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          aria-label={`Filtrar por ${label.toLocaleLowerCase('es-AR')}`}
          className="absolute right-0 top-[calc(100%+6px)] z-30 max-h-72 min-w-56 overflow-y-auto rounded-lg border border-ui-border bg-surface p-1 shadow-pop scrollbar-thin"
        >
          <button
            type="button"
            role="option"
            aria-selected={value === defaultValue}
            onClick={() => select(defaultValue)}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-fg-body hover:bg-surface-hover"
          >
            <Check size={13} className={value === defaultValue ? 'text-brand' : 'opacity-0'} />
            {defaultLabel}
          </button>
          <div className="mx-2 my-1 border-t border-ui-divider" />
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={value === option.value}
              onClick={() => select(option.value)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] text-fg-body hover:bg-surface-hover"
            >
              <Check
                size={13}
                className={value === option.value ? 'text-brand' : 'opacity-0'}
              />
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
