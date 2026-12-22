import type { ButtonHTMLAttributes, Ref } from 'react';
import css from './ui.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `main`, once per view, for what one most likely wants; `quiet` for what one may ignore. */
  ref?: Ref<HTMLButtonElement>;
  tone?: 'main' | 'plain' | 'quiet';
}

/** An action in words. */
export function Button({ tone = 'plain', className, ...rest }: ButtonProps) {
  return <button type="button" data-tone={tone} className={className ? `${css.button} ${className}` : css.button} {...rest} />;
}
