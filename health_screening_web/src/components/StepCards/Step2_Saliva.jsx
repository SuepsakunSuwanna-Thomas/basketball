import React from 'react';
import { Droplet, CheckCircle2, RefreshCw, ArrowRight } from 'lucide-react';
import { BioChemistryIllustration } from '../DentalIllustrations';

export default function Step2_Saliva({ salivaData, onConfirmAndMeasure, isMeasuring }) {
  const ph = Number(salivaData?.ph || 7.15).toFixed(2);
  const tds = Number(salivaData?.ec_tds || 340).toFixed(0);
  const temp = Number(salivaData?.temp || 36.6).toFixed(1);

  // Interpretation helper for Oral Health
  const getPhStatus = (val) => {
    if (val < 6.2) return { text: 'เป็นกรดสูง (เสี่ยงเคลือบฟันสึกกร่อนและฟันผุ)', color: 'text-rose-600', badge: 'bg-rose-50 text-rose-700 border-rose-200' };
    if (val < 6.8) return { text: 'เป็นกรดอ่อน (เฝ้าระวังคราบหินปูน)', color: 'text-amber-600', badge: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (val <= 7.5) return { text: 'สมดุลปกติ ดีต่อสุขภาพฟัน (Healthy pH)', color: 'text-teal-700', badge: 'bg-teal-50 text-teal-800 border-teal-200' };
    return { text: 'เป็นด่างสูง', color: 'text-cyan-700', badge: 'bg-cyan-50 text-cyan-800 border-cyan-200' };
  };

  const getTdsStatus = (val) => {
    if (val < 200) return { text: 'เจือจาง (ดื่มน้ำเพียงพอ)', color: 'text-cyan-700' };
    if (val <= 550) return { text: 'สมดุลเกลือแร่ปกติ ชุ่มชื้นดี', color: 'text-teal-700' };
    return { text: 'เข้มข้นสูง (อาจขาดน้ำ/น้ำลายเหนียว)', color: 'text-amber-700' };
  };

  const phStatus = getPhStatus(parseFloat(ph));
  const tdsStatus = getTdsStatus(parseFloat(tds));

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left: Illustration Hub */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-gradient-to-b from-[#f2fbf9] to-[#e6f7f4] border border-teal-100 relative shadow-2xs">
          <BioChemistryIllustration className="w-52 h-52 sm:w-60 sm:h-60" />

          {/* Quick Enamel Info */}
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

        {/* Right: Step Guidance & Biochemistry Meters */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div>
            {/* Step Header Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
              <span>ขั้นตอนที่ 3 จาก 6: ตรวจวัดชีวเคมีของน้ำลาย</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight mb-2">
              ตรวจวัดกรด-ด่าง (pH) และแร่ธาตุในน้ำลาย
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-5 font-normal">
              ประเมินความสมดุลของกรด-ด่างที่ส่งผลต่อเคลือบฟันและโรคกรดไหลย้อน พร้อมวัดความเข้มข้นของเกลือแร่ในน้ำลาย
            </p>

            {/* Instruction Alert */}
            <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-xs mb-5 flex items-start gap-2.5">
              <Droplet className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-teal-900">คำแนะนำ: </span>
                โปรดจุ่มหัวโพรบวัด pH, โพรบวัดแร่ธาตุ และโพรบวัดอุณหภูมิให้มิดหัววัด รอ 3–5 วินาที แล้วกดปุ่มยืนยันครับ
              </div>
            </div>

            {/* 3 Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              
              {/* Saliva pH */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-teal-800/80 mb-1">กรด-ด่าง (pH)</div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-teal-950 font-mono">{ph}</span>
                    <span className="text-xs text-slate-400 font-medium">pH</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${phStatus.color} truncate`}>{phStatus.text}</div>
                </div>
              </div>

              {/* Saliva TDS / EC */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-teal-800/80 mb-1">แร่ธาตุในน้ำลาย</div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-teal-950 font-mono">{tds}</span>
                    <span className="text-xs text-slate-400 font-medium">ppm</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className={`text-[11px] font-bold ${tdsStatus.color} truncate`}>{tdsStatus.text}</div>
                </div>
              </div>

              {/* Saliva Temp */}
              <div className="p-4 rounded-2xl bg-[#f7fdfc] border border-teal-100 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-teal-800/80 mb-1">อุณหภูมิน้ำลาย</div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold text-teal-950 font-mono">{temp}</span>
                    <span className="text-xs text-slate-400 font-medium">°C</span>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-teal-100">
                  <div className="text-[11px] font-bold text-teal-700">ชดเชยค่าอัตโนมัติ</div>
                </div>
              </div>

            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-teal-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>กดยืนยันเพื่อบันทึกผลและเข้าสู่การวัดอุณหภูมิร่างกาย</span>
            </div>

            <button
              onClick={onConfirmAndMeasure}
              disabled={isMeasuring}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md shadow-teal-600/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
            >
              {isMeasuring ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังอ่านค่าเคมีน้ำลาย...</span>
                </>
              ) : (
                <>
                  <span>ยืนยันจุ่มโพรบแล้ว & อ่านค่า</span>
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
