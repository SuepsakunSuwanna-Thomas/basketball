import React from 'react';
import { Heart, HeartPulse, ArrowRight, CheckCircle2 } from 'lucide-react';
import { HeartO2Illustration } from '../DentalIllustrations';

export default function Step7_Pulse({ vitalsData, onConfirmAndMeasure, isMeasuring }) {
  const hasReading = vitalsData && vitalsData.bpm !== undefined && vitalsData.bpm !== null && vitalsData.bpm > 0;
  const bpm = hasReading ? vitalsData.bpm : '--';
  const spo2 = hasReading && vitalsData.spo2 ? vitalsData.spo2 : '--';

  const getBpmStatus = (val) => {
    if (val === '--' || !val) return { text: 'รอการวางนิ้วและตรวจวัดชีพจร', badge: 'bg-slate-100 text-slate-500 border-slate-200' };
    const num = parseInt(val, 10);
    if (num < 60) return { text: 'ชีพจรเต้นช้ากว่าปกติ (Bradycardia)', color: 'text-amber-700' };
    if (num <= 100) return { text: 'อัตราการเต้นหัวใจปกติ (Normal Resting HR)', color: 'text-teal-700' };
    return { text: 'ชีพจรเต้นเร็ว (Tachycardia)', color: 'text-rose-700' };
  };

  const bpmStatus = getBpmStatus(bpm);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <HeartO2Illustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Quick Info */}
          <div className="w-full mt-3 p-3.5 rounded-2xl bg-white border border-teal-200/80 shadow-2xs flex items-center justify-between">
            <div className="text-left">
              <div className="text-[11px] text-slate-400 font-medium">เซ็นเซอร์ตรวจวัดชีวภาพ</div>
              <div className="text-xs font-bold text-teal-950 font-mono">MAX30102 Optical PPG</div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
              SpO₂: {hasReading ? `${spo2}%` : 'รอตรวจ'}
            </span>
          </div>
        </div>

        {/* Right: Step Guidance & Vitals Meters */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge matching Screen 8 */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 6/7</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              วัดชีพจร
            </h2>

            {/* Instruction matching Screen 8 */}
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm mb-5 flex items-start gap-3">
              <Heart className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5 animate-pulse" />
              <div className="leading-relaxed">
                <div className="font-bold text-teal-900 text-base">วางนิ้วชี้บนเซนเซอร์ หายใจตามปกติ</div>
                <div className="text-xs text-teal-800/90 mt-0.5">อยู่นิ่งจนค่าคงที่ คำนวณจากคลื่นชีพจรจริง ไม่สุ่มตัวเลข</div>
              </div>
            </div>

            {/* 2 Metrics: BPM & SpO2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              
              {/* Heart Rate */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-teal-800/80 mb-1">
                    <span className="font-semibold">อัตราการเต้นของหัวใจจริง</span>
                    <Heart className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-extrabold font-mono ${hasReading ? 'text-teal-950' : 'text-slate-300'}`}>
                      {bpm}
                    </span>
                    <span className="text-xs font-semibold text-rose-600">BPM</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${hasReading ? (bpmStatus.color || 'text-teal-700') : 'text-slate-400'} truncate`}>
                    {bpmStatus.text}
                  </div>
                </div>
              </div>

              {/* SpO2 */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-teal-800/80 mb-1">
                    <span className="font-semibold">ความอิ่มตัวออกซิเจนจริง</span>
                    <span className="text-[11px] font-bold text-cyan-600">SpO₂</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-extrabold font-mono ${hasReading ? 'text-teal-950' : 'text-slate-300'}`}>
                      {spo2}
                    </span>
                    <span className="text-xs font-semibold text-cyan-600">%</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${hasReading ? 'text-teal-700' : 'text-slate-400'} truncate`}>
                    {hasReading ? 'ออกซิเจนคำนวณจากแสงจริง' : 'รอการตรวจวัด'}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>แตะนิ้วชี้บนเซ็นเซอร์นิ่งๆ แล้ว กดเริ่มตรวจวัดได้เลยครับ</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span>{isMeasuring ? 'กำลังจับชีพจรจริง...' : 'กดปุ่มเพื่อเริ่มตรวจ'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
