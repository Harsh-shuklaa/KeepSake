import React from 'react';

export const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-charcoal text-white hover:bg-roseAccent shadow-sm',
    secondary: 'bg-white border border-borderWarm text-charcoal hover:border-charcoal',
    rose: 'bg-roseAccent text-white hover:opacity-95 shadow-sm',
    ghost: 'text-mutedInk hover:text-charcoal hover:bg-white',
  };
  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-sm',
  };

  return (
    <button
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ className = '', children, ...props }) => (
  <div className={`saas-card ${className}`} {...props}>
    {children}
  </div>
);

export const Badge = ({ tone = 'neutral', className = '', children }) => {
  const tones = {
    neutral: 'bg-stone-100 text-charcoal',
    rose: 'bg-roseSoft text-roseAccent',
    lavender: 'bg-lavenderSoft text-lavenderAccent',
    success: 'bg-emerald-50 text-emerald-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
};

export const SectionHeader = ({ eyebrow, title, subtitle, align = 'left' }) => (
  <div className={align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
    {eyebrow && (
      <p className="text-xs font-semibold uppercase tracking-widest text-roseAccent mb-2">
        {eyebrow}
      </p>
    )}
    <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
      {title}
    </h2>
    {subtitle && (
      <p className="text-mutedInk mt-2.5 text-sm sm:text-base leading-relaxed">
        {subtitle}
      </p>
    )}
  </div>
);
