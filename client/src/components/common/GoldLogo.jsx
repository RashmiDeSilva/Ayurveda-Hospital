import React from 'react';
import { Flower2 } from 'lucide-react';

const GoldLogo = ({
  className = 'w-12 h-12',
  showText = true,
  textClass = '',
  titleClass = 'text-base sm:text-lg tracking-[0.08em]',
  subtitleClass = 'text-[10px] sm:text-xs tracking-[0.22em]'
}) => {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      <div className={`relative shrink-0 flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6f0df] via-[#e8f0df] to-[#d4e0c6] border border-[#d4c29a] shadow-sm"></div>
        <div className="relative w-full h-full flex items-center justify-center">
          <Flower2 className="w-1/2 h-1/2 text-[#2e7843]" />
        </div>
      </div>

      {showText && (
        <div className={`flex flex-col leading-none ${textClass}`}>
          <span className={`font-bold text-current leading-none font-serif uppercase whitespace-nowrap ${titleClass}`}>
            MUTHUMUNI AYURVEDA
          </span>
          <span className={`text-[#c59218] font-bold mt-1 uppercase whitespace-nowrap ${subtitleClass}`}>
            SUWA MADURA
          </span>
        </div>
      )}
    </div>
  );
};

export default GoldLogo;
