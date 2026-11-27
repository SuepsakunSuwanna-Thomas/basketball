import React from 'react';
import { Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { EcMeterIllustration } from '../DentalIllustrations';

export default function Step4_EC({ salivaData, onConfirmAndMeasure, isMeasuring }) {
  const hasReading = salivaData && salivaData.ec_tds !== undefined && salivaData.ec_tds !== null;
  const tdsVal = hasReading ? parseFloat(salivaData.ec_tds) : null;
  const tds = hasReading ? tdsVal.toFixed(0) : '--';
  const ecMicrosiemens = hasReading ? (tdsVal * 2).toFixed(0) : '--';

  const getEcStatus = (val) => {
    if (val === null) return { text: 'รอการตรวจวัดจากโพรบ EC', badge: 'bg-slate-100 text-slate-500 border-slate-200' };
    if (val < 100) return { text: 'แห้ง / ยังไม่ได้จุ่มน้ำลาย', badge: 'bg-amber-50 text-amber-800 border-amber-200' };
    if (val <= 550) return { text: 'สมดุลเกลือแร่และการนำไฟฟ้าปกติ (Healthy)', badge: 'bg-teal-50 text-teal-800 border-teal-200' };
    return { text: 'การนำไฟฟ้าสูง (น้ำลายเข้มข้น/อาจขาดน้ำ)', badge: 'bg-amber-50 text-amber-800 border-amber-200' };
  };

  const ecStatus = getEcStatus(tdsVal);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <EcMeterIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Quick EC Info */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs text-left">
            <div className="flex items-center justify-between text-xs text-teal-900 font-bold mb-1">
              <span>ความเข้มข้นสารละลายและแร่ธาตุ</span>
              <span className="text-[11px] font-semibold text-teal-600">Saliva Electrolytes</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              การนำไฟฟ้าบ่งบอกถึงปริมาณอิเล็กโทรไลต์ในน้ำลาย (Na+, K+, Cl-) และระดับความชุ่มชื้นของร่างกาย
            </p>
          </div>
        </div>

        {/* Right: Step Guidance & Meter */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 5 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 4/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              ตรวจวัดการนำไฟฟ้า (EC)
            </h2>

            {/* Instruction matching Screen 5 */}
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm mb-5 flex items-start gap-3">
              <Zap className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-teal-900 text-base">จุ่มหัววัด EC ลงในน้ำลาย</div>
                <div className="text-xs text-teal-800/90 mt-0.5">วางหัววัดให้นิ่ง รอจนค่าคงที่ อ่านค่าจริงจากขา GPIO 35</div>
              </div>
            </div>

            {/* Main Metric Display */}
            <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-teal-800/80 mb-1">ค่าการนำไฟฟ้า / แร่ธาตุจริง (EC / TDS)</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-extrabold tracking-tight font-mono ${hasReading ? 'text-teal-950' : 'text-slate-300'}`}>
                    {tds}
                  </span>
                  <span className="text-xl font-bold text-teal-600">ppm</span>
                  {hasReading && <span className="text-xs text-slate-400 font-mono">(~{ecMicrosiemens} µS/cm)</span>}
                </div>
              </div>

              <div className={`px-4 py-2 rounded-xl border text-xs font-semibold ${ecStatus.badge}`}>
                {ecStatus.text}
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>จุ่มหัววัด EC ลงในน้ำลายนิ่งแล้ว กดเริ่มตรวจวัดได้เลยครับ</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isMeasuring ? 'กำลังอ่านค่าจริง...' : 'กดปุ่มเพื่อเริ่มตรวจ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
