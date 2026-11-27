import React from 'react';
import { Thermometer, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SalivaTempIllustration } from '../DentalIllustrations';

export default function Step5_SalivaTemp({ salivaData, onConfirmAndMeasure, isMeasuring }) {
  const hasReading = salivaData && salivaData.temp !== undefined && salivaData.temp !== null && salivaData.temp > -50;
  const tempVal = hasReading ? parseFloat(salivaData.temp) : null;
  const temp = hasReading ? tempVal.toFixed(1) : '--';

  const getTempStatus = (val) => {
    if (val === null) return { text: 'รอการตรวจวัดจากโพรบ DS18B20', badge: 'bg-slate-100 text-slate-500 border-slate-200' };
    if (val < 35.5) return { text: 'อุณหภูมิน้ำลายเย็นกว่าปกติ', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200' };
    if (val <= 37.2) return { text: 'อุณหภูมิน้ำลายปกติ (Optimal Saliva Temp)', badge: 'bg-teal-50 text-teal-800 border-teal-200' };
    return { text: 'อุณหภูมิน้ำลายอุ่นสูง (เฝ้าระวังการอักเสบ)', badge: 'bg-amber-50 text-amber-800 border-amber-200' };
  };

  const tempStatus = getTempStatus(tempVal);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <SalivaTempIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Sensor Info */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs flex items-center justify-between">
            <div className="text-left">
              <div className="text-[11px] text-slate-400 font-medium">เซ็นเซอร์ตรวจวัดอุณหภูมิน้ำลาย</div>
              <div className="text-sm font-bold text-teal-950 font-mono">DS18B20 Stainless Probe</div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
              {hasReading ? 'อ่านค่าจริงสำเร็จ' : 'รอการอ่านค่า'}
            </span>
          </div>
        </div>

        {/* Right: Step Guidance & Meter */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 6 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 5/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              วัดอุณหภูมิน้ำลาย
            </h2>

            {/* Instruction matching Screen 6 */}
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm mb-5 flex items-start gap-3">
              <Thermometer className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-teal-900 text-base">จุ่มหัววัดอุณหภูมิลงในตัวอย่างน้ำลาย</div>
                <div className="text-xs text-teal-800/90 mt-0.5">รอจนกว่าค่าคงที่ อ่านค่าจริงจากโพรบสแตนเลส (GPIO 19)</div>
              </div>
            </div>

            {/* Main Metric Display */}
            <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex items-center justify-between mb-6">
              <div>
                <div className="text-xs font-semibold text-teal-800/80 mb-1">อุณหภูมิน้ำลายจริง (Actual Saliva Temp)</div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-extrabold tracking-tight font-mono ${hasReading ? 'text-teal-950' : 'text-slate-300'}`}>
                    {temp}
                  </span>
                  <span className="text-xl font-bold text-teal-600">°C</span>
                </div>
              </div>

              <div className={`px-4 py-2 rounded-xl border text-xs font-semibold ${tempStatus.badge}`}>
                {tempStatus.text}
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>จุ่มโพรบวัดอุณหภูมิลงในหลอดตัวอย่างแล้ว กดเริ่มตรวจวัดได้เลยครับ</span>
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
