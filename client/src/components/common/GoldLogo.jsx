import React from 'react';
import { Flower2 } from 'lucide-react';

const GoldLogo = ({ className = 'w-12 h-12', showText = true, textClass = '' }) => {
  return (
    <div className="flex items-center gap-3">
      <div className={`relative shrink-0 flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6f0df] via-[#e8f0df] to-[#d4e0c6] border border-[#d4c29a] shadow-sm"></div>
        <div className="relative w-full h-full flex items-center justify-center">
          <Flower2 className="w-1/2 h-1/2 text-[#2e7843]" />
        </div>
      </div>

      {showText && (
        <div className={`flex flex-col leading-none ${textClass}`}>
          <span className="font-bold text-current text-lg sm:text-xl tracking-[0.18em] leading-none font-serif uppercase">
            MUTHUMUNI AYURVEDA
          </span>
          <span className="text-[9px] sm:text-[10px] text-[#c59218] font-bold tracking-[0.32em] mt-1 uppercase">
            SUWA MADURA
          </span>
        </div>
      )}
    </div>
  );
};

export default GoldLogo;
