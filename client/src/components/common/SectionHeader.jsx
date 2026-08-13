import React from 'react';

const SectionHeader = ({
  eyebrow,
  title,
  description,
  align = 'left',
  titleAs: TitleTag = 'h2',
  className = '',
  eyebrowClassName = '',
  titleClassName = '',
  descriptionClassName = '',
  children
}) => {
  const centered = align === 'center';

  return (
    <div className={`space-y-3 ${centered ? 'text-center' : ''} ${className}`.trim()}>
      {eyebrow && (
        <p
          className={`text-xs uppercase tracking-[0.25em] font-semibold ${centered ? 'mx-auto' : ''} ${
            eyebrowClassName || 'text-[#c59218]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      {title && (
        <TitleTag
          className={`font-bold text-[#143d22] font-serif leading-tight ${centered ? 'mx-auto' : ''} ${
            titleClassName || 'text-2xl sm:text-3xl lg:text-4xl'
          }`}
        >
          {title}
        </TitleTag>
      )}
      {description && (
        <p
          className={`text-slate-600 leading-8 ${centered ? 'mx-auto' : ''} ${
            descriptionClassName || 'text-sm sm:text-base'
          }`}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  );
};

export default SectionHeader;
