import React from 'react';
import { Eye, RefreshCw, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ColorInspectIllustration } from '../DentalIllustrations';

export default function Step2_Color({ colorData, onConfirmAndMeasure, isMeasuring }) {
  const isMeasured = colorData && colorData.color_name && colorData.color_name !== 'ยังไม่ได้ตรวจ';
  const hex = isMeasured ? (colorData.hex || '#FFFFFF') : '#E2E8F0';
  const colorName = isMeasured ? colorData.color_name : 'รอการตรวจวัด';
  const r = isMeasured ? (colorData.r ?? 0) : 0;
  const g = isMeasured ? (colorData.g ?? 0) : 0;
  const b = isMeasured ? (colorData.b ?? 0) : 0;

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub & Color Visualizer */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <ColorInspectIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Color Preview Badge */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl border-2 border-teal-300 shadow-inner flex items-center justify-center transition-all"
                style={{ backgroundColor: hex }}
              >
                {isMeasuring && <RefreshCw className="w-4 h-4 text-teal-700 animate-spin" />}
              </div>
              <div className="text-left">
                <div className="text-[11px] text-slate-400 font-medium">เฉดสีที่ตรวจจับได้จริง</div>
                <div className={`text-sm font-bold ${isMeasured ? 'text-teal-950' : 'text-slate-400'}`}>
                  {colorName}
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold px-2 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
              {isMeasured ? hex : 'รอตรวจ'}
            </span>
          </div>
        </div>

        {/* Right: Step Guidance & Spectral Channels */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 3 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 2/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              ตรวจวัดสี
            </h2>
            
            {/* Instruction matching Screen 3 */}
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm mb-5 flex items-start gap-3">
              <Eye className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-teal-900 text-base">ปิดฝาครอบให้สนิท</div>
                <div className="text-xs text-teal-800/90 mt-0.5">เตรียมตรวจวัดสีและความขุ่นของน้ำลายจากเซ็นเซอร์จริง TCS34725</div>
              </div>
            </div>

            {/* Detailed Spectral Channels */}
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 mb-6 space-y-2.5 text-xs">
              <div className="text-xs font-bold text-teal-950 mb-1 flex items-center justify-between">
                <span>ค่าสเปกตรัมแสงสะท้อนจากเซ็นเซอร์ (Raw Optical Channels)</span>
                <span className="text-[11px] text-slate-400 font-normal">TCS34725 RGB</span>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Red (สเปกตรัมสีแดง):</span>
                  <span className="font-mono font-bold text-rose-600">{isMeasured ? r : '-'}</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="bg-rose-500 h-1.5 rounded-full transition-all" style={{ width: `${isMeasured ? Math.min(100, (r / 255) * 100) : 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Green (สเปกตรัมสีเขียว):</span>
                  <span className="font-mono font-bold text-emerald-600">{isMeasured ? g : '-'}</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="bg-emerald-500 h-1.5 rounded-full transition-all" style={{ width: `${isMeasured ? Math.min(100, (g / 255) * 100) : 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Blue (สเปกตรัมสีฟ้า):</span>
                  <span className="font-mono font-bold text-sky-600">{isMeasured ? b : '-'}</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="bg-sky-500 h-1.5 rounded-full transition-all" style={{ width: `${isMeasured ? Math.min(100, (b / 255) * 100) : 0}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>ปิดฝาครอบเรียบร้อยแล้ว กดเริ่มตรวจวัดสีได้เลยครับ</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isMeasuring ? 'กำลังตรวจวัดจากเซ็นเซอร์...' : 'กดปุ่มเพื่อเริ่มตรวจ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
