import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import styles from './CollectionSearch.module.css'

interface CollectionSearchProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  brandName?: string
}

export default function CollectionSearch({
  value,
  onChange,
  onClear,
  brandName,
}: CollectionSearchProps) {
  const { t } = useTranslation()

  const inputRef = useRef<HTMLInputElement>(null)

  const placeholder = brandName
    ? t('catalogue.search.brandPlaceholder', {
        brand: brandName,
      })
    : t('catalogue.search.placeholder')

  function handleClear() {
    onClear()
    inputRef.current?.focus()
  }

  return (
    <div className={styles.search} role="search">
      <Search
        className={styles.searchIcon}
        size={20}
        strokeWidth={1.5}
        aria-hidden="true"
      />

      <input
        ref={inputRef}
        className={styles.input}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            handleClear()
          }
        }}
      />

      {value.length > 0 && (
        <button
          className={styles.clearButton}
          type="button"
          onClick={handleClear}
          aria-label={t('catalogue.search.clear')}
        >
          <X size={18} strokeWidth={1.5} />
        </button>
      )}
    </div>
  )
}
