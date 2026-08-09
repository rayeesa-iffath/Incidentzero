import { motion, type HTMLMotionProps } from 'framer-motion'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      whileHover={{ y: -1 }}
      className={`button button-${variant} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
