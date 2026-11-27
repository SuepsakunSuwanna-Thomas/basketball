import React from 'react';
import { HeartPulse, CheckCircle2, RefreshCw, ArrowRight, Heart, Activity } from 'lucide-react';
import { HeartO2Illustration } from '../DentalIllustrations';

export default function Step4_Vitals({ vitalsData, onConfirmAndMeasure, isMeasuring }) {
  const bpm = vitalsData?.bpm || 74;
  const spo2 = vitalsData?.spo2 || 98;

  const getBpmStatus = (val) => {
    if (val < 60) return { text: 'ชีพจรเต้นช้ากว่าปกติ (Bradycardia)', color: 'text-amber-700' };
    if (val <= 100) return { text: 'อัตราการเต้นหัวใจปกติ (Normal Resting HR)', color: 'text-teal-700' };
    return { text: 'ชีพจรเต้นเร็ว (Tachycardia)', color: 'text-rose-700' };
  };

  const getSpo2Status = (val) => {
    if (val >= 96) return { text: 'ออกซิเจนในเลือดอยู่ในเกณฑ์ดีเยี่ยม', color: 'text-teal-700' };
    if (val >= 94) return { text: 'ออกซิเจนอยู่ในเกณฑ์เฝ้าระวัง', color: 'text-amber-700' };
    return { text: 'ระดับออกซิเจนต่ำ ควรพบแพทย์ทันที', color: 'text-rose-700' };
  };

  const bpmStatus = getBpmStatus(bpm);
  const spo2Status = getSpo2Status(spo2);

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
              <div className="text-xs font-bold text-teal-950">MAX30102 Optical PPG</div>
            </div>
            <span className="text-xs font-semibold px-2 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
              Finger Pulse
            </span>
          </div>
        </div>

        {/* Right: Step Guidance & Vitals Meters */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 5 จาก 6: ตรวจวัดสัญญาณชีพ</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              วัดอัตราชีพจรและออกซิเจนในเลือด
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-5 font-normal">
              ตรวจจับการสูบฉีดโลหิตผ่านหลอดเลือดฝอยปลายนิ้ว เพื่อตรวจนับอัตราการเต้นของหัวใจและความอิ่มตัวของออกซิเจนในร่างกาย
            </p>

            {/* Instruction Alert */}
            <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-xs mb-5 flex items-start gap-2.5">
              <Heart className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5 animate-pulse" />
              <div className="leading-relaxed">
                <span className="font-bold text-teal-900">คำแนะนำ: </span>
                วางปลายนิ้วชี้แตะบนหน้ากระจกเซ็นเซอร์เบาๆ (ห้ามกดแรงจนเลือดหยุดไหล) อยู่นิ่งๆ ในระหว่างตรวจวัดครับ
              </div>
            </div>

            {/* 2 Vitals Metrics Display */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              
              {/* Heart Rate (BPM) */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-teal-800/80 mb-1">
                    <span className="font-semibold">อัตราการเต้นของหัวใจ</span>
                    <Heart className="w-4 h-4 text-rose-500 animate-heart" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-teal-950 font-mono">{bpm}</span>
                    <span className="text-xs font-semibold text-rose-600">BPM</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${bpmStatus.color} truncate`}>{bpmStatus.text}</div>
                </div>
              </div>

              {/* Blood Oxygen SpO2 */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-teal-800/80 mb-1">
                    <span className="font-semibold">ออกซิเจนในเลือด (SpO2)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white text-teal-800 border border-teal-200 font-medium">O₂</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-teal-950 font-mono">{spo2}</span>
                    <span className="text-xs font-semibold text-teal-600">%</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${spo2Status.color} truncate`}>{spo2Status.text}</div>
                </div>
              </div>

            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>กดยืนยันเพื่อบันทึกสัญญาณชีพ และเข้าสู่การสรุปผลตรวจสุขภาพ</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md shadow-teal-600/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
            >
              {isMeasuring ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังวัดชีพจรและออกซิเจน (ประมาณ 4 วินาที)...</span>
                </>
              ) : (
                <>
                  <span>ยืนยันวางนิ้วแล้ว & อ่านค่า</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
