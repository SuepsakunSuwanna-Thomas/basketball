import React from 'react';
import { Palette, Droplet, Zap, Thermometer, HeartPulse, FileText, CheckCircle2 } from 'lucide-react';
import { ToothSticker, SalivaDropSticker, MouthCareSticker } from './DentalStickers';

export const STEPS_CONFIG = [
  {
    step: 1,
    title: 'เตรียมตัวอย่าง',
    subtitle: 'บ้วนปาก & เก็บน้ำลาย',
    fraction: '1/7',
    sticker: ToothSticker,
    icon: Droplet,
  },
  {
    step: 2,
    title: 'ตรวจวัดสี',
    subtitle: 'ตรวจวัดสีและความขุ่น',
    fraction: '2/7',
    sticker: SalivaDropSticker,
    icon: Palette,
  },
  {
    step: 3,
    title: 'กรด-ด่าง (pH)',
    subtitle: 'จุ่มหัววัด pH ในน้ำลาย',
    fraction: '3/7',
    sticker: MouthCareSticker,
    icon: Droplet,
  },
  {
    step: 4,
    title: 'นำไฟฟ้า (EC)',
    subtitle: 'จุ่มหัววัด EC ในน้ำลาย',
    fraction: '4/7',
    sticker: null,
    icon: Zap,
  },
  {
    step: 5,
    title: 'อุณหภูมิน้ำลาย',
    subtitle: 'จุ่มหัววัดอุณหภูมิ',
    fraction: '5/7',
    sticker: null,
    icon: Thermometer,
  },
  {
    step: 6,
    title: 'วัดชีพจร',
    subtitle: 'ชีพจร & ออกซิเจนปลายนิ้ว',
    fraction: '6/7',
    sticker: null,
    icon: HeartPulse,
  },
  {
    step: 7,
    title: 'สรุปผลการตรวจ',
    subtitle: 'รวมผล 5 รายการ',
    fraction: '7/7',
    sticker: ToothSticker,
    icon: FileText,
  },
];

export default function StepGuide({ currentStep, onSelectStep }) {
  return (
    <div className="w-full bg-white/85 backdrop-blur-md p-3 rounded-2xl border border-teal-100 mb-6 shadow-xs relative overflow-hidden">
      
      {/* Decorative background watermark */}
      <div className="absolute right-2 -bottom-2 opacity-5 pointer-events-none">
        <ToothSticker className="w-32 h-32" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {STEPS_CONFIG.map((item) => {
          const Icon = item.icon;
          const Sticker = item.sticker;
          const isCurrent = currentStep === item.step;
          const isDone = currentStep > item.step;

          return (
            <button
              key={item.step}
              onClick={() => onSelectStep(item.step)}
              className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group cursor-pointer ${
                isCurrent
                  ? 'bg-teal-50/90 border-teal-400 text-teal-950 shadow-xs ring-2 ring-teal-400/20'
                  : isDone
                  ? 'bg-white border-slate-200/90 text-slate-700 hover:bg-teal-50/40'
                  : 'bg-slate-50/60 border-slate-100 text-slate-400 hover:bg-slate-100/60 opacity-75 hover:opacity-100'
              }`}
            >
              {/* Top Step Number and Status icon */}
              <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-[10px] font-bold tracking-tight px-1.5 py-0.5 rounded-md ${
                  isCurrent 
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : isDone
                    ? 'bg-teal-100 text-teal-800'
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.fraction}
                </span>

                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                ) : Sticker ? (
                  <Sticker className="w-3.5 h-3.5" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-teal-600' : 'text-slate-400'}`} />
                )}
              </div>

              {/* Title & Subtitle */}
              <div className={`text-[11px] font-bold leading-snug transition-colors line-clamp-1 ${
                isCurrent ? 'text-teal-950' : isDone ? 'text-slate-800' : 'text-slate-500'
              }`}>
                {item.title}
              </div>
              <div className="text-[9.5px] text-slate-400 font-normal leading-tight truncate w-full mt-0.5">
                {item.subtitle}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
