import React from 'react';

// 1. Welcome & Preparation Illustration: น้องฟันถือกระจกส่องฟัน พร้อมแก้วน้ำสะอาดและหยดน้ำลาย
export function WelcomeIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        {/* Soft Background Circular Glow */}
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Small sparkling bubbles */}
        <circle cx="50" cy="70" r="6" fill="#99f6e4" />
        <circle cx="195" cy="85" r="8" fill="#5eead4" />
        <circle cx="180" cy="160" r="5" fill="#2dd4bf" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="65" ry="12" fill="#0f766e" fillOpacity="0.12" />

        {/* Main Tooth Body */}
        <path 
          d="M70 70C70 42 92 35 120 35C148 35 170 42 170 70C170 92 165 108 162 130C158 152 154 182 136 182C124 182 124 150 120 150C116 150 116 182 104 182C86 182 82 152 78 130C75 108 70 92 70 70Z" 
          fill="url(#toothGrad)" 
          stroke="#0f766e" 
          strokeWidth="5" 
          strokeLinejoin="round" 
        />

        {/* Tooth Top Enamel Highlight */}
        <path 
          d="M82 62C88 48 102 44 120 44C138 44 152 48 158 62C150 52 136 48 120 48C104 48 90 52 82 62Z" 
          fill="white" 
          fillOpacity="0.9" 
        />

        {/* Cute Face */}
        <circle cx="102" cy="88" r="4.5" fill="#0f766e" />
        <circle cx="138" cy="88" r="4.5" fill="#0f766e" />
        <circle cx="96" cy="102" r="7" fill="#fda4af" fillOpacity="0.5" />
        <circle cx="144" cy="102" r="7" fill="#fda4af" fillOpacity="0.5" />
        <path d="M110 102C114 110 126 110 130 102" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />

        {/* Dental Mirror Handheld */}
        <g transform="rotate(18 175 110)">
          <line x1="165" y1="135" x2="165" y2="75" stroke="#0d9488" strokeWidth="6" strokeLinecap="round" />
          <circle cx="165" cy="65" r="16" fill="#e0f2fe" stroke="#0d9488" strokeWidth="5" />
          <ellipse cx="162" cy="62" rx="10" ry="7" fill="white" fillOpacity="0.75" />
        </g>

        {/* Saliva Droplet Mascot beside tooth */}
        <g transform="translate(32, 115) scale(0.65)">
          <path 
            d="M50 14C50 14 24 48 24 66C24 80 35.5 86 50 86C64.5 86 76 80 76 66C76 48 50 14 50 14Z" 
            fill="#5eead4" 
            stroke="#0f766e" 
            strokeWidth="4" 
          />
          <circle cx="42" cy="58" r="3.5" fill="#0f766e" />
          <circle cx="58" cy="58" r="3.5" fill="#0f766e" />
          <path d="M46 68C48 72 52 72 54 68" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
          <path d="M35 52C35 44 40 36 46 28" stroke="white" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Sparkles */}
        <path d="M60 40L63 30L66 40L76 43L66 46L63 56L60 46L50 43L60 40Z" fill="#14b8a6" />
        <path d="M175 42L177 35L179 42L186 44L179 46L177 53L175 46L168 44L175 42Z" fill="#2dd4bf" />

        <defs>
          <linearGradient id="toothGrad" x1="120" y1="35" x2="120" y2="182" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="0.75" stopColor="#f0fdfa" />
            <stop offset="1" stopColor="#ccfbf1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// 2. Color & Clarity Illustration: หลอดทดลองน้ำลายพร้อมสเปกตรัมแสง RGB ตรวจความใส
export function ColorInspectIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.4" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="55" ry="10" fill="#0f766e" fillOpacity="0.12" />

        {/* Optical Sensor Box / Chamber */}
        <rect x="55" y="85" width="130" height="90" rx="16" fill="#f8fafc" stroke="#0d9488" strokeWidth="4" />
        <rect x="68" y="98" width="104" height="64" rx="10" fill="#134e4a" />

        {/* Optical Light Rays (RGB Beam) */}
        <path d="M80 130L160 115" stroke="#f43f5e" strokeWidth="3" strokeDasharray="4 2" />
        <path d="M80 130L160 130" stroke="#10b981" strokeWidth="3" strokeDasharray="4 2" />
        <path d="M80 130L160 145" stroke="#38bdf8" strokeWidth="3" strokeDasharray="4 2" />

        {/* Test Tube in the middle */}
        <rect x="106" y="42" width="28" height="110" rx="14" fill="#e0f2fe" fillOpacity="0.85" stroke="#0f766e" strokeWidth="4" />
        {/* Liquid level */}
        <path d="M107 100C114 98 126 98 133 100V138C133 145.7 126.7 152 120 152C113.3 152 107 145.7 107 138V100Z" fill="#5eead4" fillOpacity="0.9" />

        {/* Measuring marks on tube */}
        <line x1="126" y1="65" x2="132" y2="65" stroke="#0f766e" strokeWidth="2.5" />
        <line x1="124" y1="75" x2="132" y2="75" stroke="#0f766e" strokeWidth="2.5" />
        <line x1="126" y1="85" x2="132" y2="85" stroke="#0f766e" strokeWidth="2.5" />

        {/* Cute Mascot Peeking */}
        <circle cx="185" cy="70" r="18" fill="#ffffff" stroke="#0f766e" strokeWidth="3.5" />
        <circle cx="178" cy="67" r="2.5" fill="#0f766e" />
        <circle cx="192" cy="67" r="2.5" fill="#0f766e" />
        <path d="M182 75C184 78 188 78 190 75" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="174" cy="74" r="3" fill="#fda4af" />
        <circle cx="196" cy="74" r="3" fill="#fda4af" />

        {/* Sensor Lens */}
        <circle cx="78" cy="130" r="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="3" />
        <circle cx="162" cy="130" r="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="3" />
      </svg>
    </div>
  );
}

// 3. Saliva Chemistry Illustration: โพรบวัด pH แก้ว และเกราะเคลือบฟันป้องกันกรด
export function BioChemistryIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="58" ry="11" fill="#0f766e" fillOpacity="0.12" />

        {/* Shield of Enamel Protection */}
        <path 
          d="M80 55C106 48 134 48 160 55C164 105 152 145 120 175C88 145 76 105 80 55Z" 
          fill="#e6fffa" 
          stroke="#0d9488" 
          strokeWidth="4.5" 
          strokeLinejoin="round" 
        />

        {/* Cute Tooth in Shield */}
        <path 
          d="M100 85C100 72 108 68 120 68C132 68 140 72 140 85C140 98 138 106 136 116C134 126 132 140 125 140C121 140 121 126 120 126C119 126 119 140 115 140C108 140 106 126 104 116C102 106 100 98 100 85Z" 
          fill="white" 
          stroke="#0f766e" 
          strokeWidth="3.5" 
        />
        {/* Smile on Tooth */}
        <circle cx="114" cy="92" r="2.2" fill="#0f766e" />
        <circle cx="126" cy="92" r="2.2" fill="#0f766e" />
        <path d="M117 99C119 102 121 102 123 99" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />

        {/* pH Probe passing through */}
        <g transform="rotate(-25 120 120)">
          <rect x="175" y="40" width="16" height="110" rx="8" fill="#f8fafc" stroke="#0f766e" strokeWidth="3.5" />
          <circle cx="183" cy="148" r="9" fill="#38bdf8" stroke="#0f766e" strokeWidth="3.5" />
          <path d="M183 50V135" stroke="#0d9488" strokeWidth="2" strokeDasharray="3 3" />
        </g>

        {/* Sparkles */}
        <path d="M78 45L80 38L82 45L89 47L82 49L80 56L78 49L71 47L78 45Z" fill="#14b8a6" />
        <path d="M165 145L166 140L167 145L172 146L167 147L166 152L165 147L160 146L165 145Z" fill="#2dd4bf" />
      </svg>
    </div>
  );
}

// 4. Forehead Contactless Temperature Illustration: สแกนเนอร์อินฟราเรดตรวจวัดไข้พร้อมรัศมีความอบอุ่น
export function ForeheadTempIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="55" ry="11" fill="#0f766e" fillOpacity="0.12" />

        {/* Cute Person Forehead / Face Silhouette */}
        <path 
          d="M60 180C60 150 72 135 78 120C82 110 82 85 96 70C110 55 130 55 140 65C148 73 148 90 148 105" 
          stroke="#0f766e" 
          strokeWidth="5" 
          strokeLinecap="round" 
        />
        {/* Soft Cheerful Blush */}
        <circle cx="110" cy="115" r="9" fill="#fda4af" fillOpacity="0.6" />
        {/* Happy closed eye */}
        <path d="M98 100C102 96 108 96 112 100" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />

        {/* Contactless Thermometer Device */}
        <g transform="translate(130, 75) rotate(-10)">
          {/* Handle */}
          <rect x="35" y="30" width="22" height="65" rx="10" fill="#ffffff" stroke="#0d9488" strokeWidth="4" />
          {/* Head */}
          <path d="M15 15H55C60.5 15 65 19.5 65 25V45C65 50.5 60.5 55 55 55H15V15Z" fill="#f0fdfa" stroke="#0d9488" strokeWidth="4" />
          {/* Digital Screen on back */}
          <rect x="28" y="22" width="26" height="18" rx="4" fill="#134e4a" />
          <text x="32" y="35" fill="#5eead4" fontSize="9" fontWeight="bold" fontFamily="monospace">36.6</text>
          {/* Infrared Sensor Tip */}
          <circle cx="15" cy="35" r="6" fill="#38bdf8" stroke="#0f766e" strokeWidth="3" />
        </g>

        {/* Infrared Beams (2-3 cm wave) */}
        <path d="M130 92C125 90 120 92 115 90" stroke="#14b8a6" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 3" />
        <path d="M132 102C127 100 122 102 117 100" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 3" />
      </svg>
    </div>
  );
}

// 5. Vitals Illustration: ก้อนเมฆออกซิเจนบริสุทธิ์และหัวใจเต้นแข็งแรง
export function HeartO2Illustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="55" ry="11" fill="#0f766e" fillOpacity="0.12" />

        {/* Happy Heart Mascot */}
        <g className="animate-heart origin-center">
          <path 
            d="M120 85C110 65 85 65 72 80C56 98 56 122 84 148L120 178L156 148C184 122 184 98 168 80C155 65 130 65 120 85Z" 
            fill="url(#heartGrad)" 
            stroke="#e11d48" 
            strokeWidth="4" 
            strokeLinejoin="round" 
          />
          {/* Eyes & Smile on Heart */}
          <circle cx="104" cy="108" r="3.5" fill="#881337" />
          <circle cx="136" cy="108" r="3.5" fill="#881337" />
          <path d="M112 120C116 126 124 126 128 120" stroke="#881337" strokeWidth="3" strokeLinecap="round" />
          <circle cx="98" cy="116" r="4.5" fill="#fda4af" />
          <circle cx="142" cy="116" r="4.5" fill="#fda4af" />
        </g>

        {/* Pulse ECG wave line */}
        <path 
          d="M45 135H75L82 120L90 150L98 115L106 142L112 135H195" 
          stroke="#0d9488" 
          strokeWidth="4" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />

        {/* Oxygen Molecule SpO2 Badge */}
        <g transform="translate(150, 48)">
          <circle cx="22" cy="22" r="20" fill="#ffffff" stroke="#0d9488" strokeWidth="3.5" />
          <text x="12" y="27" fill="#0f766e" fontSize="14" fontWeight="bold">O₂</text>
        </g>

        <defs>
          <linearGradient id="heartGrad" x1="120" y1="70" x2="120" y2="178" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fb7185" />
            <stop offset="1" stopColor="#e11d48" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// 6. Report Illustration: แฟ้มสุขภาพพร้อมเหรียญทองฟันแข็งแรงเกรด A+
export function MedicalReportIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="195" rx="60" ry="11" fill="#0f766e" fillOpacity="0.12" />

        {/* Clinical Clipboard Document */}
        <rect x="75" y="45" width="90" height="135" rx="14" fill="#ffffff" stroke="#0d9488" strokeWidth="4.5" />
        {/* Metal clip */}
        <rect x="100" y="38" width="40" height="16" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="3.5" />

        {/* Checklist lines on clipboard */}
        <line x1="94" y1="75" x2="146" y2="75" stroke="#0d9488" strokeWidth="4" strokeLinecap="round" />
        <line x1="94" y1="92" x2="136" y2="92" stroke="#99f6e4" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="94" y1="107" x2="142" y2="107" stroke="#99f6e4" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="94" y1="122" x2="130" y2="122" stroke="#99f6e4" strokeWidth="3.5" strokeLinecap="round" />

        {/* Gold Dental Medal Stamp */}
        <g transform="translate(130, 130)">
          <circle cx="24" cy="24" r="22" fill="#fef08a" stroke="#ca8a04" strokeWidth="3.5" />
          <path 
            d="M17 22C17 17 20 15 24 15C28 15 31 17 31 22C31 26 30 29 29 32C28 35 27 38 25 38C24 38 24 35 24 35C24 35 24 38 23 38C21 38 20 35 19 32C18 29 17 26 17 22Z" 
            fill="#ffffff" 
            stroke="#ca8a04" 
            strokeWidth="1.5" 
          />
        </g>

        {/* Sparkles */}
        <path d="M62 60L64 52L66 60L73 62L66 64L64 72L62 64L55 62L62 60Z" fill="#14b8a6" />
        <path d="M178 72L180 65L182 72L188 74L182 76L180 83L178 76L172 74L178 72Z" fill="#2dd4bf" />
      </svg>
    </div>
  );
}

// 7. Saliva Tube Illustration (Step 1/8 เตรียมตัวอย่างน้ำลาย)
export function SalivaTubeIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="205" rx="35" ry="8" fill="#0f766e" fillOpacity="0.12" />

        {/* Test Tube Body */}
        <path 
          d="M102 65V170C102 181 110 190 120 190C130 190 138 181 138 170V65H102Z" 
          fill="#ffffff" 
          stroke="#0d9488" 
          strokeWidth="4" 
        />

        {/* Saliva Liquid in tube (3-5 ml level) */}
        <path 
          d="M104 110H136V170C136 179 129 188 120 188C111 188 104 179 104 170V110Z" 
          fill="#5eead4" 
          fillOpacity="0.65" 
        />
        {/* Liquid meniscus top wave */}
        <ellipse cx="120" cy="110" rx="16" ry="3.5" fill="#2dd4bf" />

        {/* Measurement Marks */}
        <line x1="126" y1="90" x2="134" y2="90" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="128" y1="105" x2="134" y2="105" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="120" x2="134" y2="120" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="128" y1="135" x2="134" y2="135" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="124" y1="150" x2="134" y2="150" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />

        {/* Tube Cap (Cyan) */}
        <rect x="98" y="44" width="44" height="22" rx="5" fill="#2dd4bf" stroke="#0f766e" strokeWidth="4" />
        <line x1="108" y1="48" x2="108" y2="62" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />
        <line x1="116" y1="48" x2="116" y2="62" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />
        <line x1="124" y1="48" x2="124" y2="62" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />
        <line x1="132" y1="48" x2="132" y2="62" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />

        {/* Sparkles & Bubbles */}
        <circle cx="112" cy="140" r="3" fill="#ffffff" fillOpacity="0.8" />
        <circle cx="124" cy="160" r="2.5" fill="#ffffff" fillOpacity="0.8" />
        <path d="M78 80L80 72L82 80L90 82L82 84L80 92L78 84L70 82L78 80Z" fill="#14b8a6" />
        <path d="M162 100L164 94L166 100L172 102L166 104L164 110L162 104L156 102L162 100Z" fill="#2dd4bf" />
      </svg>
    </div>
  );
}

// 8. pH Meter Illustration (Step 3/8 ตรวจวัดกรด-ด่าง)
export function PhMeterIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="205" rx="55" ry="10" fill="#0f766e" fillOpacity="0.12" />

        {/* Meter Body */}
        <rect x="65" y="70" width="60" height="95" rx="10" fill="#ffffff" stroke="#0d9488" strokeWidth="4.5" />
        {/* Screen */}
        <rect x="75" y="82" width="40" height="30" rx="5" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2.5" />
        <text x="82" y="102" fill="#0f766e" fontSize="13" fontWeight="bold" fontFamily="sans-serif">pH</text>
        {/* Buttons */}
        <circle cx="85" cy="132" r="5" fill="#99f6e4" stroke="#0d9488" strokeWidth="2" />
        <circle cx="105" cy="132" r="5" fill="#99f6e4" stroke="#0d9488" strokeWidth="2" />
        <line x1="80" y1="150" x2="110" y2="150" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" />

        {/* Cable from Meter to Probe */}
        <path d="M125 75C145 75 155 90 155 105" stroke="#0d9488" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* pH Probe Electrode */}
        <rect x="148" y="105" width="14" height="70" rx="4" fill="#ffffff" stroke="#0d9488" strokeWidth="3.5" />
        {/* Probe Bulb Glass Tip */}
        <path d="M148 165C148 175 162 175 162 165V160H148V165Z" fill="#2dd4bf" stroke="#0d9488" strokeWidth="3" />
        {/* Cable Collar */}
        <rect x="146" y="98" width="18" height="8" rx="2" fill="#0f766e" />

        {/* Sparkles */}
        <path d="M50 85L52 79L54 85L60 87L54 89L52 95L50 89L44 87L50 85Z" fill="#14b8a6" />
        <path d="M185 85L187 79L189 85L195 87L189 89L187 95L185 89L179 87L185 85Z" fill="#2dd4bf" />
      </svg>
    </div>
  );
}

// 9. EC Meter Illustration (Step 4/8 ตรวจวัดการนำไฟฟ้า)
export function EcMeterIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="205" rx="30" ry="8" fill="#0f766e" fillOpacity="0.12" />

        {/* EC / TDS Pen Body */}
        <rect x="105" y="48" width="30" height="120" rx="8" fill="#ffffff" stroke="#0d9488" strokeWidth="4.5" />
        {/* Grip Cap top */}
        <rect x="107" y="44" width="26" height="8" rx="3" fill="#0f766e" />

        {/* Pen LCD Screen */}
        <rect x="111" y="65" width="18" height="25" rx="3" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2" />
        <line x1="114" y1="73" x2="124" y2="73" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="114" y1="81" x2="122" y2="81" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />

        {/* Operational buttons on pen */}
        <circle cx="120" cy="100" r="3" fill="#2dd4bf" />
        <circle cx="120" cy="110" r="3" fill="#2dd4bf" />

        {/* Probe Cap & Electrode Pins */}
        <path d="M107 168L112 188H128L133 168H107Z" fill="#ccfbf1" stroke="#0d9488" strokeWidth="3.5" />
        <line x1="116" y1="188" x2="116" y2="198" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
        <line x1="124" y1="188" x2="124" y2="198" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />

        {/* Conductivity Wave Sparkles */}
        <path d="M80 120C75 115 75 125 70 120" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M160 120C165 115 165 125 170 120" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="85" cy="80" r="4" fill="#99f6e4" />
        <circle cx="155" cy="80" r="4" fill="#99f6e4" />
      </svg>
    </div>
  );
}

// 10. Saliva Temp Illustration (Step 5/8 วัดอุณหภูมิน้ำลาย)
export function SalivaTempIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="205" rx="45" ry="9" fill="#0f766e" fillOpacity="0.12" />

        {/* Saliva Beaker */}
        <path d="M85 115V185C85 192 92 198 100 198H140C148 198 155 192 155 185V115H85Z" fill="#ffffff" stroke="#0d9488" strokeWidth="4" />
        <path d="M87 135V185C87 190 92 195 98 195H142C148 195 153 190 153 185V135H87Z" fill="#5eead4" fillOpacity="0.5" />

        {/* Stainless Steel Probe (DS18B20 style) */}
        <rect x="115" y="55" width="10" height="110" rx="5" fill="#f1f5f9" stroke="#0d9488" strokeWidth="3.5" />
        {/* Metal Tip */}
        <rect x="115" y="145" width="10" height="20" rx="3" fill="#cbd5e1" stroke="#0f766e" strokeWidth="3" />
        {/* Cable Wire going up */}
        <path d="M120 55C120 35 140 35 150 45" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* Digital Temp Badge */}
        <g transform="translate(150, 75)">
          <rect x="0" y="0" width="46" height="24" rx="6" fill="#134e4a" />
          <text x="6" y="16" fill="#5eead4" fontSize="11" fontWeight="bold" fontFamily="monospace">36.6°</text>
        </g>

        {/* Warm thermal waves */}
        <path d="M72 155C70 150 74 145 72 140" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M168 155C170 150 166 145 168 140" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}

// 11. Periodontal Risk Check Illustration (Screen 10)
export function PeriodontalRiskIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="200" rx="50" ry="10" fill="#0f766e" fillOpacity="0.12" />

        {/* Shield / Enamel Safe Base */}
        <circle cx="120" cy="115" r="54" fill="#059669" />
        <circle cx="120" cy="115" r="48" fill="#10b981" />

        {/* Big White Checkmark */}
        <path 
          d="M98 116L112 130L144 98" 
          stroke="white" 
          strokeWidth="10" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />

        {/* Sparkles */}
        <path d="M60 70L62 62L64 70L72 72L64 74L62 82L60 74L52 72L60 70Z" fill="#10b981" />
        <path d="M180 70L182 62L184 70L192 72L184 74L182 82L180 74L172 72L180 70Z" fill="#10b981" />
      </svg>
    </div>
  );
}

// 12. Wai / Thank You Illustration (Screen 11 เสร็จสิ้น ขอบคุณที่ใช้บริการ)
export function WaiThanksIllustration({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
        <circle cx="120" cy="120" r="100" fill="#f0fdfa" />
        <circle cx="120" cy="120" r="80" fill="#ccfbf1" fillOpacity="0.45" />

        {/* Shadow */}
        <ellipse cx="120" cy="205" rx="50" ry="10" fill="#0f766e" fillOpacity="0.12" />

        {/* Thai Greeting (ไหว้) Hands Mascot */}
        <g transform="translate(120, 118)">
          {/* Left Palm & Fingers */}
          <path 
            d="M-22 55C-28 42 -30 20 -28 0C-26 -16 -20 -38 -8 -50C-3 -56 2 -52 0 -44C-3 -32 -6 -16 -8 0C-8 16 -12 40 -12 55H-22Z" 
            fill="#ffffff" 
            stroke="#0d9488" 
            strokeWidth="4" 
            strokeLinejoin="round" 
          />
          {/* Right Palm & Fingers */}
          <path 
            d="M22 55C28 42 30 20 28 0C26 -16 20 -38 8 -50C3 -56 -2 -52 0 -44C3 -32 6 -16 8 0C8 16 12 40 12 55H22Z" 
            fill="#ffffff" 
            stroke="#0d9488" 
            strokeWidth="4" 
            strokeLinejoin="round" 
          />
          {/* Joined palms center glow */}
          <ellipse cx="0" cy="8" rx="14" ry="32" fill="#5eead4" fillOpacity="0.45" />
          {/* Cuffs */}
          <rect x="-30" y="52" width="22" height="15" rx="4" fill="#2dd4bf" stroke="#0f766e" strokeWidth="3" />
          <rect x="8" y="52" width="22" height="15" rx="4" fill="#2dd4bf" stroke="#0f766e" strokeWidth="3" />
        </g>

        {/* Golden Aura Rings & Sparkles */}
        <circle cx="120" cy="110" r="60" stroke="#5eead4" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
        <path d="M60 60L62 52L64 60L72 62L64 64L62 72L60 64L52 62L60 60Z" fill="#14b8a6" />
        <path d="M180 60L182 52L184 60L192 62L184 64L182 72L180 64L172 62L180 60Z" fill="#14b8a6" />
      </svg>
    </div>
  );
}
