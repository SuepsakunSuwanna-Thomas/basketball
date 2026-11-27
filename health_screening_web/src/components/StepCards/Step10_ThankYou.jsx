import React from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { WaiThanksIllustration } from '../DentalIllustrations';

export default function Step10_ThankYou({ onResetSession }) {
  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto text-center flex flex-col items-center justify-center">
        
        {/* Header Badge matching Screen 11 */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
          <span>เสร็จสิ้น</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-extrabold text-teal-950 tracking-tight mb-4">
          ขอบคุณที่ใช้บริการ
        </h2>

        {/* Thai Wai Illustration */}
        <div className="p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 mb-6 shadow-2xs">
          <WaiThanksIllustration className="w-52 h-52 sm:w-60 sm:h-60" />
        </div>

        {/* Instruction matching Screen 11 */}
        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm sm:text-base mb-8 max-w-md">
          <div className="font-bold text-teal-900 mb-0.5">กรุณานำหลอดตัวอย่างออก</div>
          <div className="text-xs text-teal-800/80">เตรียมเครื่องสำหรับรอบถัดไป</div>
        </div>

        {/* Action Button matching Screen 11 */}
        <button
          onClick={onResetSession}
          className="w-full sm:w-auto px-10 py-4 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-lg font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          <span>ตรวจคนต่อไป</span>
        </button>

      </div>

    </div>
  );
}
