import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'seal';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-aizome text-white border border-aizome hover:bg-aizome-hover active:scale-[0.99] disabled:opacity-45',
  secondary:
    'bg-paper text-sumi border border-hairline-strong hover:bg-mist hover:border-ash active:scale-[0.99] disabled:opacity-45',
  ghost:
    'bg-transparent text-sumi border border-transparent hover:bg-mist/80 underline-offset-4 hover:underline disabled:opacity-45',
  seal:
    'bg-shu text-white border border-shu hover:bg-shu-hover active:scale-[0.99] disabled:opacity-45',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2 text-xs gap-1.5',
  md: 'min-h-10 sm:min-h-10 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-11 px-6 py-3 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconLeft,
  iconRight,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center font-medium rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer',
        'transition-[background-color,border-color,color,transform,opacity] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aizome',
        'disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {iconLeft ? <span className="shrink-0" aria-hidden="true">{iconLeft}</span> : null}
      <span>{children}</span>
      {iconRight ? <span className="shrink-0" aria-hidden="true">{iconRight}</span> : null}
    </button>
  );
}
