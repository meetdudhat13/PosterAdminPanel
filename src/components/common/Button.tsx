import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
type ButtonSize = 'xs' | 'sm' | 'md';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#862C43] text-white hover:bg-[#702337] border border-transparent shadow-xs',
  accent: 'bg-[#B88B45] text-white hover:bg-[#a37938] border border-transparent shadow-xs',
  secondary: 'bg-white text-[#252333] border border-[#E8E5E0] hover:bg-[#F7F6F3]',
  ghost: 'bg-transparent text-[#252333] border border-transparent hover:bg-[#EFEDE8]',
  danger: 'bg-[#C94C4C] text-white hover:bg-[#b23d3d] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded',
  sm: 'h-8 px-3 text-xs font-medium gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-[13px] font-medium gap-2 rounded-md',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#862C43] disabled:opacity-45 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
};
