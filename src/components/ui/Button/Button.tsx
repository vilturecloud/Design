import type {
  ButtonHTMLAttributes,
  ReactNode,
} from 'react'

import styles from './Button.module.css'

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  icon?: ReactNode
}

export default function Button({
  children,
  variant = 'primary',
  size = 'medium',
  icon,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[
        styles.button,
        styles[variant],
        styles[size],
        className,
      ].join(' ')}
    >
      {children}

      {icon && (
        <span className={styles.icon}>
          {icon}
        </span>
      )}
    </button>
  )
}