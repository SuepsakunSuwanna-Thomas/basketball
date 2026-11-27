import React, { useEffect } from 'react';
import { 
  CheckCircle2, AlertTriangle, ShieldCheck, Printer, 
  Droplet, Thermometer, Heart, ArrowRight, Award, FileText
} from 'lucide-react';
import { PeriodontalRiskIllustration } from '../DentalIllustrations';
import confetti from 'canvas-confetti';

export default function Step9_Assessment({ data, onNext, onResetSession }) {
  const hasPh = data?.saliva?.ph !== undefined && data?.saliva?.ph !== null && data?.saliva?.ph > 0;
  const ph = hasPh ? parseFloat(data.saliva.ph) : null;

  const hasTds = data?.saliva?.ec_tds !== undefined && data?.saliva?.ec_tds !== null;
  const tds = hasTds ? parseFloat(data.saliva.ec_tds) : null;

  const hasSalivaTemp = data?.saliva?.temp !== undefined && data?.saliva?.temp !== null && data?.saliva?.temp > -50;
  const salivaTemp = hasSalivaTemp ? parseFloat(data.saliva.temp) : null;

  const hasBpm = data?.vitals?.bpm !== undefined && data?.vitals?.bpm !== null && data?.vitals?.bpm > 0;
  const bpm = hasBpm ? parseInt(data.vitals.bpm, 10) : null;
  const spo2 = hasBpm && data?.vitals?.spo2 ? parseInt(data.vitals.spo2, 10) : null;

  // Real Medical Evaluation strictly from measured data
  let risks = [];
  let score = 100;
  let measuredCount = 0;

  if (hasPh) {
    measuredCount++;
    if (ph < 6.2) {
      risks.push(`น้ำลายเป็นกรดสูง (pH ${ph.toFixed(2)}): เสี่ยงเคลือบฟันสึกกร่อนและฟันผุ`);
      score -= 30;
    } else if (ph < 6.8) {
      risks.push(`น้ำลายเป็นกรดอ่อน (pH ${ph.toFixed(2)}): เฝ้าระวังคราบหินปูน`);
      score -= 15;
    }
  }

  if (hasTds) {
    measuredCount++;
    if (tds > 550) {
      risks.push(`การนำไฟฟ้า/แร่ธาตุสูง (${tds.toFixed(0)} ppm): น้ำลายมีความหนืด ร่างกายอาจขาดน้ำ`);
      score -= 20;
    }
  }

  if (hasSalivaTemp) {
    measuredCount++;
    if (salivaTemp >= 38.0) {
      risks.push(`อุณหภูมิในช่องปากสูง (${salivaTemp.toFixed(1)}°C): อาจมีภาวะอักเสบในช่องปาก`);
      score -= 15;
    }
  }

  if (hasBpm) {
    measuredCount++;
    if (bpm > 100) {
      risks.push(`ชีพจรเต้นเร็วขณะพัก (${bpm} BPM)`);
      score -= 15;
    } else if (bpm < 55) {
      risks.push(`ชีพจรเต้นช้า (${bpm} BPM)`);
      score -= 10;
    }
  }

  // Risk Classification
  let riskLevel = 'ความเสี่ยงต่ำ';
  let riskMessage = 'ไม่พบสัญญาณเสี่ยงที่เด่นชัด จากข้อมูลที่ตรวจวัด ดูแลสุขภาพช่องปากสม่ำเสมอ';
  let riskBadgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';

  if (measuredCount === 0) {
    riskLevel = 'ยังไม่มีข้อมูลการตรวจวัด';
    riskMessage = 'กรุณาดำเนินการตรวจวัดจากเซ็นเซอร์จริงตามขั้นตอนเพื่อทำการประเมินผล';
    score = 0;
  } else if (risks.length >= 2 || score < 65) {
    riskLevel = 'ความเสี่ยงสูง';
    riskMessage = 'ตรวจพบสัญญาณความเสี่ยงในช่องปาก ควรปรึกษาทันตแพทย์เพื่อตรวจเช็คอย่างละเอียด';
    riskBadgeColor = 'bg-rose-50 text-rose-800 border-rose-200';
  } else if (risks.length === 1 || score < 80) {
    riskLevel = 'ความเสี่ยงปานกลาง';
    riskMessage = 'พบปัจจัยเฝ้าระวังบางประการ ควรดื่มน้ำเพิ่มขึ้น และแปรงฟันอย่างถูกวิธี';
    riskBadgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
  }

  // Confetti only on genuine good score
  useEffect(() => {
    if (measuredCount > 0 && score >= 80) {
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#0d9488', '#14b8a6', '#5eead4', '#10b981'],
        });
      } catch (e) {
        // Ignore in headless/sim
      }
    }
  }, [measuredCount, score]);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto space-y-6">

        {/* Top Header Badge */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-2">
            <Award className="w-3.5 h-3.5 text-teal-600" />
            <span>รายงานผลการประเมินความเสี่ยงโรคช่องปาก</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight">
            สรุปการคัดกรองสุขภาพ
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            วิเคราะห์ความเสี่ยงโรคฟันผุและสุขภาพช่องปากจากเซ็นเซอร์จริง
          </p>
        </div>

        {/* Risk Score Card */}
        <div className="p-6 rounded-3xl bg-teal-50/50 border border-teal-100 flex flex-col sm:flex-row items-center gap-6 shadow-2xs">
          <div className="w-28 h-28 flex-shrink-0 flex items-center justify-center">
            <PeriodontalRiskIllustration riskLevel={riskLevel === 'ความเสี่ยงสูง' ? 'high' : riskLevel === 'ความเสี่ยงปานกลาง' ? 'moderate' : 'low'} />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-2">
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${riskBadgeColor}`}>
                {riskLevel}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {measuredCount > 0 ? `คะแนนสุขภาวะ: ${score}/100` : 'รอข้อมูลการตรวจ'}
              </span>
            </div>

            <p className="text-slate-700 text-sm leading-relaxed">
              {riskMessage}
            </p>
          </div>
        </div>

        {/* Detailed Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <h4 className="text-sm font-bold text-teal-950 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>ข้อแนะนำการดูแลตามผลตรวจจริง</span>
            </h4>
            {risks.length > 0 ? (
              <div className="space-y-2 mb-3">
                <div className="text-xs font-bold text-rose-700">ปัจจัยเสี่ยงที่ตรวจพบ:</div>
                <ul className="text-xs text-rose-600 space-y-1">
                  {risks.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <li>• แปรงฟันอย่างน้อยวันละ 2 ครั้งด้วยยาสีฟันผสมฟลูออไรด์</li>
              <li>• ดื่มน้ำสะอาดให้เพียงพอ 1.5–2 ลิตรต่อวัน เพื่อกระตุ้นน้ำลายชะล้างกรด</li>
              <li>• หลีกเลี่ยงอาหารและเครื่องดื่มรสหวานหรือมีความเป็นกรดจัด</li>
              <li>• ตรวจสุขภาพฟันและขูดหินปูนกับทันตแพทย์ทุกๆ 6 เดือน</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            <h4 className="text-sm font-bold text-teal-950 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              <span>สรุปค่าจริงที่วัดได้จากเซ็นเซอร์</span>
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-700">
                <span>กรด-ด่างน้ำลาย (pH):</span>
                <span className="font-mono font-bold text-teal-950">{hasPh ? `${ph.toFixed(2)} pH` : 'ยังไม่ได้ตรวจ'}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>การนำไฟฟ้า (EC/TDS):</span>
                <span className="font-mono font-bold text-teal-950">{hasTds ? `${tds.toFixed(0)} ppm` : 'ยังไม่ได้ตรวจ'}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>อุณหภูมิน้ำลาย:</span>
                <span className="font-mono font-bold text-teal-950">{hasSalivaTemp ? `${salivaTemp.toFixed(1)} °C` : 'ไม่ได้ต่อโพรบ'}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>ชีพจร / ออกซิเจน:</span>
                <span className="font-mono font-bold text-teal-950">{hasBpm ? `${bpm} BPM / ${spo2 || '--'}%` : 'ยังไม่ได้ตรวจ'}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90">
          <button
            onClick={() => window.print()}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>พิมพ์รายงานสรุปผลจริง</span>
          </button>

          <button
            onClick={onNext}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <span>เสร็จสิ้นการตรวจ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
