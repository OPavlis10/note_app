import { X } from 'lucide-react'
import { useState } from 'react'

interface TagInputProps {
  tags: string[]
  onChange: (tags: string[]) => void
}

/** Štítky jako řádek čipů s textovým polem; Enter nebo čárka přidá štítek. */
export function TagInput({ tags, onChange }: TagInputProps) {
  const [value, setValue] = useState('')

  const add = () => {
    const t = value.trim().replace(/^#/, '').toLowerCase()
    setValue('')
    if (!t || tags.includes(t)) return
    onChange([...tags, t])
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((t) => (
        <span key={t} className="inline-flex h-6 items-center gap-1 rounded-full bg-surface-2 pl-2.5 pr-1 text-sm text-ink-2">
          #{t}
          <button
            type="button"
            aria-label={`Odebrat štítek ${t}`}
            onClick={() => onChange(tags.filter((x) => x !== t))}
            className="hoverable flex h-4 w-4 items-center justify-center rounded-full text-ink-3 hover:bg-surface-3 hover:text-ink"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          } else if (e.key === 'Backspace' && !value && tags.length) {
            onChange(tags.slice(0, -1))
          }
        }}
        onBlur={add}
        placeholder={tags.length ? 'Přidat štítek' : 'Štítky'}
        aria-label="Přidat štítek"
        className="h-6 min-w-24 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
      />
    </div>
  )
}
