import type {
  InputHTMLAttributes,
  ReactNode,
} from 'react'

import styles from './Input.module.css'

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode
}

export default function Input({
  icon,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className={styles.wrapper}>
      {icon && (
        <span
          className={styles.icon}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}

      <input
        {...props}
        className={`${styles.input} ${className}`}
      />
    </div>
  )
}