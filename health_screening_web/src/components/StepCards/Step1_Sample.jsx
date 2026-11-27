import React from 'react';
import { Droplet, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SalivaTubeIllustration } from '../DentalIllustrations';

export default function Step1_Sample({ onConfirmAndMeasure, isMeasuring }) {
  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Saliva Tube Illustration */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <SalivaTubeIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Tube Level Badge */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs flex items-center justify-between">
            <div className="text-left">
              <div className="text-[11px] text-slate-400 font-medium">ปริมาตรที่ต้องการ</div>
              <div className="text-sm font-bold text-teal-950">3 – 5 มิลลิลิตร (มล.)</div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
              หลอดปิดฝาสนิท
            </span>
          </div>
        </div>

        {/* Right: Step Guidance & Checklist */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 2 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 1/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              เตรียมตัวอย่างน้ำลาย
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
              การเตรียมตัวอย่างน้ำลายที่ถูกต้องและสะอาด จะทำให้ผลตรวจวัดค่าสีและชีวเคมีมีความแม่นยำสูง
            </p>

            {/* Exact Points from Screen 2 */}
            <div className="space-y-4 mb-8">
              
              <div className="p-4 rounded-2xl bg-slate-50/80 hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-200 transition-all flex items-start gap-4 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 mt-0.5 shadow-xs">
                  1
                </div>
                <div>
                  <h4 className="text-base font-bold text-teal-950">บ้วนปากด้วยน้ำสะอาด รอ 1-2 นาที</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-normal">
                    บ้วนปากด้วยน้ำเปล่าเพื่อล้างเศษอาหารตกค้าง จากนั้นนั่งพัก 1-2 นาทีเพื่อให้น้ำลายหลั่งสดใหม่
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-200 transition-all flex items-start gap-4 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-teal-500 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 mt-0.5 shadow-xs">
                  2
                </div>
                <div>
                  <h4 className="text-base font-bold text-teal-950">เก็บน้ำลาย 3-5 มล. ใส่หลอดและปิดฝา</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-normal">
                    บ้วนน้ำลายลงในหลอดเก็บตัวอย่างให้ได้ระดับขีด 3-5 มล. แล้วปิดฝาให้แน่นสนิท
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>เมื่อเตรียมตัวอย่างเรียบร้อยแล้ว กดปุ่มเพื่อไปยังขั้นตอนถัดไป</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isMeasuring ? 'กำลังประมวลผล...' : 'กดปุ่มเพื่อดำเนินการต่อ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
