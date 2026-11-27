import React from 'react';

// Tooth Sticker (สติกเกอร์รูปฟันสีขาวสะอาด ประกายวิบวับ)
export function ToothSticker({ className = "w-8 h-8", shiny = true }) {
  return (
    <div className={`inline-flex items-center justify-center relative select-none ${className}`}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xs">
        {/* Soft Shadow Base */}
        <ellipse cx="50" cy="92" rx="28" ry="5" fill="#0d9488" fillOpacity="0.12" />
        {/* Main Tooth Body */}
        <path 
          d="M26 28C26 15 36 12 50 12C64 12 74 15 74 28C74 38 72 45 70 56C68 67 67 86 58 86C52 86 52 68 50 68C48 68 48 86 42 86C33 86 32 67 30 56C28 45 26 38 26 28Z" 
          fill="url(#toothGradient)" 
          stroke="#0f766e" 
          strokeWidth="3.5" 
          strokeLinejoin="round" 
        />
        {/* Enamel Highlight */}
        <path 
          d="M32 24C35 18 42 16 50 16C58 16 65 18 68 24C65 20 58 18 50 18C42 18 35 20 32 24Z" 
          fill="white" 
          fillOpacity="0.8" 
        />
        {/* Cute Gentle Smile */}
        <path 
          d="M44 42C47 45 53 45 56 42" 
          stroke="#0f766e" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
        />
        {/* Cute Cheeks */}
        <circle cx="38" cy="40" r="3.5" fill="#f43f5e" fillOpacity="0.25" />
        <circle cx="62" cy="40" r="3.5" fill="#f43f5e" fillOpacity="0.25" />
        {/* Eyes */}
        <circle cx="41" cy="34" r="2.2" fill="#0f766e" />
        <circle cx="59" cy="34" r="2.2" fill="#0f766e" />
        {/* Shiny Sparkle on Crown */}
        {shiny && (
          <path 
            d="M68 18L70 12L72 18L78 20L72 22L70 28L68 22L62 20L68 18Z" 
            fill="#2dd4bf" 
          />
        )}
        <defs>
          <linearGradient id="toothGradient" x1="50" y1="12" x2="50" y2="86" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="0.8" stopColor="#f0fdfa" />
            <stop offset="1" stopColor="#ccfbf1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// Saliva Droplet Sticker (สติกเกอร์หยดน้ำลายใสสะอาด สดชื่น)
export function SalivaDropSticker({ className = "w-8 h-8" }) {
  return (
    <div className={`inline-flex items-center justify-center relative select-none ${className}`}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xs">
        {/* Soft shadow */}
        <ellipse cx="50" cy="88" rx="22" ry="4" fill="#0d9488" fillOpacity="0.12" />
        {/* Droplet Body */}
        <path 
          d="M50 14C50 14 24 48 24 66C24 80 35.5 86 50 86C64.5 86 76 80 76 66C76 48 50 14 50 14Z" 
          fill="url(#salivaGradient)" 
          stroke="#0d9488" 
          strokeWidth="3" 
          strokeLinejoin="round" 
        />
        {/* Specular Highlight reflection */}
        <path 
          d="M34 58C34 50 40 40 48 30C44 38 40 48 40 58C40 64 36 64 34 58Z" 
          fill="white" 
          fillOpacity="0.75" 
        />
        {/* Micro bubble */}
        <circle cx="58" cy="68" r="4" fill="white" fillOpacity="0.6" stroke="#14b8a6" strokeWidth="1" />
        <circle cx="64" cy="56" r="2.5" fill="white" fillOpacity="0.5" />
        <defs>
          <linearGradient id="salivaGradient" x1="50" y1="14" x2="50" y2="86" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e0f2fe" />
            <stop offset="0.5" stopColor="#99f6e4" />
            <stop offset="1" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// Mouth / Smile Care Sticker (สติกเกอร์รอยยิ้มและสุขภาพช่องปาก)
export function MouthCareSticker({ className = "w-8 h-8" }) {
  return (
    <div className={`inline-flex items-center justify-center relative select-none ${className}`}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-xs">
        {/* Round Badge */}
        <circle cx="50" cy="50" r="44" fill="#f0fdfa" stroke="#0d9488" strokeWidth="3" />
        {/* Smiling Lips */}
        <path 
          d="M25 48C32 64 68 64 75 48C68 53 32 53 25 48Z" 
          fill="#fda4af" 
          stroke="#e11d48" 
          strokeWidth="2.5" 
          strokeLinejoin="round" 
        />
        {/* White Healthy Teeth */}
        <path 
          d="M32 49C40 54 60 54 68 49C65 52 35 52 32 49Z" 
          fill="white" 
        />
        {/* Sparkle */}
        <path d="M72 26L74 20L76 26L82 28L76 30L74 36L72 30L66 28L72 26Z" fill="#14b8a6" />
      </svg>
    </div>
  );
}
