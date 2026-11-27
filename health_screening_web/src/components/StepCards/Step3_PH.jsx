import React from 'react';
import { Droplet, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PhMeterIllustration } from '../DentalIllustrations';

export default function Step3_PH({ salivaData, onConfirmAndMeasure, isMeasuring }) {
  const hasReading = salivaData && salivaData.ph !== undefined && salivaData.ph !== null && salivaData.ph > 0;
  const phVal = hasReading ? parseFloat(salivaData.ph) : null;
  const ph = hasReading ? phVal.toFixed(2) : '--';

  const getPhStatus = (val) => {
    if (val === null) return { text: 'รอการตรวจวัดจากหัววัด pH', badge: 'bg-slate-100 text-slate-500 border-slate-200' };
    if (val < 6.2) return { text: 'เป็นกรดสูง (เสี่ยงเคลือบฟันสึกกร่อนและฟันผุ)', badge: 'bg-rose-50 text-rose-700 border-rose-200' };
    if (val < 6.8) return { text: 'เป็นกรดอ่อน (เฝ้าระวังคราบหินปูน)', badge: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (val <= 7.5) return { text: 'สมดุลปกติ ดีต่อสุขภาพฟัน (Healthy pH)', badge: 'bg-teal-50 text-teal-800 border-teal-200' };
    return { text: 'เป็นด่างสูง', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200' };
  };

  const phStatus = getPhStatus(phVal);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <PhMeterIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Enamel Info */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs text-left">
            <div className="flex items-center justify-between text-xs text-teal-900 font-bold mb-1">
              <span>เกราะปกป้องเคลือบฟัน</span>
              <span className="text-[11px] font-semibold text-teal-600">Enamel Safe</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              น้ำลายที่มีค่า pH 6.8–7.5 จะมีฤทธิ์ต้านทานกรด ช่วยคืนแร่ธาตุสู่ผิวเคลือบฟัน (Remineralization)
            </p>
          </div>
        </div>

        {/* Right: Step Guidance & Meter */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 4 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 3/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              ตรวจวัดกรด-ด่าง (pH)
            </h2>

            {/* Instruction matching Screen 4 */}
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm mb-5 flex items-start gap-3">
              <Droplet className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-teal-900 text-base">จุ่มหัววัด pH ลงในน้ำลาย</div>
                <div className="text-xs text-teal-800/90 mt-0.5">วางหัววัดให้นิ่ง รอจนค่าคงที่ อ่านค่าตรงจากโพรบแอนะล็อก (GPIO 34)</div>
              </div>
            </div>

            {/* Main Metric Display */}
            <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-teal-800/80 mb-1">ค่าความเป็นกรด-ด่างจริง (Actual pH)</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-extrabold tracking-tight font-mono ${hasReading ? 'text-teal-950' : 'text-slate-300'}`}>
                    {ph}
                  </span>
                  <span className="text-xl font-bold text-teal-600">pH</span>
                </div>
              </div>

              <div className={`px-4 py-2 rounded-xl border text-xs font-semibold ${phStatus.badge}`}>
                {phStatus.text}
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>จุ่มหัววัด pH ลงในน้ำลายนิ่งแล้ว กดเริ่มตรวจวัดได้เลยครับ</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isMeasuring ? 'กำลังอ่านค่าแรงดันจริง...' : 'กดปุ่มเพื่อเริ่มตรวจ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
