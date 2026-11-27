import React from 'react';
import { Sparkles, ArrowRight, Smile, ShieldCheck } from 'lucide-react';
import { WelcomeIllustration } from '../DentalIllustrations';

export default function Step0_Welcome({ onNext, isSimulating }) {
  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Charming Medical Vector Illustration */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <WelcomeIllustration className="w-52 h-52 sm:w-60 sm:h-60" />
          
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-teal-200/90 text-teal-800 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>เริ่มต้นดูแลสุขภาพช่องปากอย่างถูกวิธี</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 max-w-xs leading-relaxed">
            ระบบตรวจคัดกรองเบื้องต้น ตรวจสุขภาพช่องปากและร่างกายอย่างครบวงจร
          </p>
        </div>

        {/* Right: Step Guidance & Action */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 1 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ยินดีต้อนรับ</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-1">
              ตรวจสุขภาพช่องปากและร่างกาย
            </h2>
            <div className="text-base sm:text-lg font-semibold text-teal-700 mb-3">
              ระบบตรวจคัดกรองเบื้องต้น
            </div>
            <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
              สถานีตรวจวิเคราะห์ตัวอย่างน้ำลายและสัญญาณชีพแบบอัจฉริยะ 
              ประเมินความเสี่ยงโรคปริทันต์ ความสมดุลของกรด-ด่าง แร่ธาตุ อุณหภูมิ และการทำงานของหัวใจ
            </p>

            {/* Checklist highlights */}
            <div className="space-y-3 mb-8">
              <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-200 transition-all flex items-start gap-3.5 shadow-2xs">
                <div className="w-8 h-8 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5 shadow-xs">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-bold text-teal-950">ตรวจครบ 8 ขั้นตอนมาตรฐาน</h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                    วิเคราะห์ทั้งสี, pH, EC, อุณหภูมิน้ำลาย, อุณหภูมิร่างกาย และชีพจร
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-teal-50/50 border border-slate-200/80 hover:border-teal-200 transition-all flex items-start gap-3.5 shadow-2xs">
                <div className="w-8 h-8 rounded-xl bg-teal-500 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 mt-0.5 shadow-xs">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-bold text-teal-950">รู้ผลทันที ปลอดภัย ไร้สัมผัส</h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                    ประมวลผลด้วยเซ็นเซอร์ทางการแพทย์แบบ Real-time และสรุปผลประเมินทันที
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                <Smile className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-teal-950">
                  พร้อมเริ่มการตรวจแล้ว
                </div>
                <div className="text-[11px] text-teal-800/80">
                  กดปุ่มด้านล่างนี้ หรือกดปุ่มบนเครื่องตรวจได้เลยครับ
                </div>
              </div>
            </div>

            <button
              onClick={onNext}
              disabled={isSimulating}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isSimulating ? 'กำลังเริ่มระบบ...' : 'กดปุ่มเพื่อเริ่มต้น'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
