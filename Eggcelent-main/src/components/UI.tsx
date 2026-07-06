import React, { useState } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Eye, EyeOff } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { motion } from 'motion/react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-egg-yellow text-egg-black hover:bg-yellow-400 font-black uppercase tracking-wider',
      secondary: 'bg-egg-green text-egg-muted border border-egg-muted/20 hover:bg-egg-green-light/50',
      outline: 'border border-white/20 text-white/80 hover:bg-white/10 hover:text-white',
      ghost: 'bg-transparent hover:bg-white/5 text-white/60 hover:text-white',
      danger: 'bg-red-600/20 text-red-500 border border-red-500/30 hover:bg-red-600/30',
    };
    const sizes = {
      sm: 'px-4 py-2 text-[10px]',
      md: 'px-6 py-2.5 text-sm',
      lg: 'px-10 py-4 text-base',
      icon: 'p-3',
    };

    return (
      <motion.button
        whileHover={{ 
          scale: 1.02,
          rotate: [0, -1, 1, -1, 0],
          transition: { duration: 0.3 }
        }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'inline-flex items-center justify-center rounded-xl transition-colors active:scale-95 disabled:opacity-50 disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const actualType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className="space-y-1.5 w-full text-left">
        {label && <label className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">{label}</label>}
        <div className="relative flex items-center w-full">
          <input
            ref={ref}
            type={actualType}
            className={cn(
              'flex h-11 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-egg-yellow/50 transition-all shadow-inner',
              isPassword && 'pr-12',
              error && 'border-red-500 focus:ring-red-500',
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 text-white/40 hover:text-white/80 active:scale-95 transition-all p-1.5 focus:outline-none flex items-center justify-center"
              title={showPassword ? "Hide password" : "Show password"}
              id="toggle-password-visibility"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {error && <p className="text-xs text-red-500 ml-1">{error}</p>}
      </div>
    );
  }
);

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const Switch = ({ checked, onChange, disabled }: SwitchProps) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cn(
      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
      checked ? "bg-egg-yellow" : "bg-white/10"
    )}
  >
    <span
      className={cn(
        "pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out",
        checked ? "translate-x-5 bg-egg-black" : "translate-x-0 bg-white"
      )}
    />
  </button>
);

export const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel" }: { 
  isOpen: boolean, 
  onClose: () => void, 
  onConfirm: () => void, 
  title: string, 
  message: string,
  confirmText?: string,
  cancelText?: string
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-sm glass-panel p-8 space-y-6 shadow-2xl border-white/20"
      >
        <div className="space-y-2 text-center">
          <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">{title}</h3>
          <p className="text-sm text-white/60 leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-3 pt-4">
          <Button variant="ghost" className="flex-1 text-[10px]" onClick={onClose}>
            {cancelText}
          </Button>
          <Button variant="primary" className="flex-1 text-[10px] bg-red-500 hover:bg-red-600" onClick={() => {
            onConfirm();
            onClose();
          }}>
            {confirmText}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export const BrandLogo = ({ className, size = "md", hideText = false }: { className?: string, size?: "sm" | "md" | "lg", hideText?: boolean }) => {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16"
  };
  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl"
  };
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <motion.div 
        whileHover={{ rotate: [0, -5, 5, -5, 0], scale: 1.1 }}
        className={cn(sizes[size], "relative flex items-center justify-center p-1 egg-shape border border-egg-yellow/20 bg-egg-yellow/5")}
      >
        <img 
          src="https://gjfwrphhhgodjhtgwmum.supabase.co/storage/v1/object/public/Logos/eggcelent_logo.png" 
          alt="Eggcelent Logo" 
          className="w-full h-full object-cover relative z-10"
          referrerPolicy="no-referrer"
        />
      </motion.div>
      {!hideText && (
        <span className={cn("font-black tracking-tighter uppercase italic text-white", textSizes[size])}>
          Eggcelent
        </span>
      )}
    </div>
  );
};
