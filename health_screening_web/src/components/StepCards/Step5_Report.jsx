import React, { useEffect } from 'react';
import { 
  FileText, ShieldCheck, AlertTriangle, RotateCcw, 
  Printer, Droplet, HeartPulse, Thermometer, Smile, CheckCircle2, Award
} from 'lucide-react';
import { MedicalReportIllustration } from '../DentalIllustrations';
import { ToothSticker, SalivaDropSticker } from '../DentalStickers';
import confetti from 'canvas-confetti';

export default function Step5_Report({ data, onResetSession }) {
  const ph = Number(data?.saliva?.ph || 7.15);
  const tds = Number(data?.saliva?.ec_tds || 340);
  const salivaTemp = Number(data?.saliva?.temp || 36.6);
  const bodyTemp = Number(data?.body_temp?.object_c || 36.6);
  const bpm = Number(data?.vitals?.bpm || 74);
  const spo2 = Number(data?.vitals?.spo2 || 98);
  const colorName = data?.color?.color_name || 'ใสปกติ';

  // Medical Assessment Logic
  let risks = [];
  let score = 100;

  // 1. pH & Oral Health Assessment
  let phCategory = { 
    title: 'สุขภาพฟันและสมดุลกรด-ด่าง', 
    status: 'สมดุลปกติ', 
    level: 'safe', 
    details: 'ค่า pH น้ำลายอยู่ในเกณฑ์เหมาะสม ช่วยปกป้องเคลือบฟัน ลดความเสี่ยงฟันผุ และยับยั้งเชื้อแบคทีเรีย' 
  };
  if (ph < 6.2) {
    phCategory = { 
      title: 'สุขภาพฟันและสมดุลกรด-ด่าง', 
      status: 'เป็นกรดสูง (เฝ้าระวัง)', 
      level: 'danger', 
      details: 'น้ำลายมีความเป็นกรดสูง เสี่ยงต่อการเกิดเคลือบฟันสึกกร่อน กรดไหลย้อน หรือฟันผุได้ง่ายขึ้น' 
    };
    risks.push('ภาวะน้ำลายเป็นกรดสูง (เสี่ยงเคลือบฟันสึกกร่อนและฟันผุ)');
    score -= 20;
  } else if (ph < 6.8) {
    phCategory = { 
      title: 'สุขภาพฟันและสมดุลกรด-ด่าง', 
      status: 'กรดอ่อน', 
      level: 'warning', 
      details: 'น้ำลายมีแนวโน้มเป็นกรดเล็กน้อย ควรระวังการเกิดคราบพลัคหรือหินปูน' 
    };
    score -= 10;
  }

  // 2. TDS / Hydration Assessment
  let tdsCategory = { 
    title: 'ความชุ่มชื้นและสมดุลน้ำในช่องปาก', 
    status: 'ชุ่มชื้นดี', 
    level: 'safe', 
    details: 'ระดับความเข้มข้นสารละลายและแร่ธาตุในน้ำลายเหมาะสม ร่างกายได้รับน้ำเพียงพอ' 
  };
  if (tds > 550) {
    tdsCategory = { 
      title: 'ความชุ่มชื้นและสมดุลน้ำในช่องปาก', 
      status: 'ความเข้มข้นสูง', 
      level: 'warning', 
      details: 'น้ำลายมีความหนืด บ่งบอกว่าร่างกายอาจดื่มน้ำน้อยหรือมีภาวะขาดน้ำ' 
    };
    risks.push('แนวโน้มร่างกายขาดน้ำ หรือน้ำลายมีความหนืดสูง');
    score -= 15;
  }

  // 3. Body Temperature / Fever Assessment
  let tempCategory = { 
    title: 'อุณหภูมิร่างกายและการติดเชื้อ', 
    status: 'ไม่มีไข้', 
    level: 'safe', 
    details: 'อุณหภูมิร่างกายอยู่ในเกณฑ์ปกติ ไม่พบสัญญาณการติดเชื้อหรือการอักเสบ' 
  };
  if (bodyTemp >= 38.0) {
    tempCategory = { 
      title: 'อุณหภูมิร่างกายและการติดเชื้อ', 
      status: 'มีไข้สูง', 
      level: 'danger', 
      details: `ตรวจพบอุณหภูมิ ${bodyTemp.toFixed(1)}°C มีโอกาสติดเชื้อหรืออักเสบในร่างกาย` 
    };
    risks.push(`มีไข้สูง (${bodyTemp.toFixed(1)}°C) ควรเช็ดตัวและปรึกษาแพทย์`);
    score -= 25;
  } else if (bodyTemp >= 37.5) {
    tempCategory = { 
      title: 'อุณหภูมิร่างกายและการติดเชื้อ', 
      status: 'มีไข้ต่ำ', 
      level: 'warning', 
      details: `อุณหภูมิ ${bodyTemp.toFixed(1)}°C ตัวรุมๆ ควรพักผ่อนให้เพียงพอ` 
    };
    risks.push(`มีไข้ต่ำ (${bodyTemp.toFixed(1)}°C)`);
    score -= 15;
  }

  // 4. Vitals Assessment
  let vitalsCategory = { 
    title: 'อัตราการเต้นหัวใจและออกซิเจน', 
    status: 'สมบูรณ์ดี', 
    level: 'safe', 
    details: 'ชีพจรและการหายใจอยู่ในเกณฑ์ปกติ ออกซิเจนในเลือดสมบูรณ์แข็งแรง' 
  };
  if (spo2 < 94) {
    vitalsCategory = { 
      title: 'อัตราการเต้นหัวใจและออกซิเจน', 
      status: 'ออกซิเจนต่ำ', 
      level: 'danger', 
      details: `ออกซิเจนในเลือด ${spo2}% ต่ำกว่าเกณฑ์มาตรฐาน อาจหายใจติดขัดหรือเหนื่อยล้า` 
    };
    risks.push('ระดับออกซิเจนในเลือดต่ำกว่าเกณฑ์ปกติ');
    score -= 30;
  } else if (bpm > 100 || bpm < 55) {
    vitalsCategory = { 
      title: 'อัตราการเต้นหัวใจและออกซิเจน', 
      status: 'ชีพจรผิดปกติ', 
      level: 'warning', 
      details: `อัตราการเต้นของหัวใจ ${bpm} ครั้ง/นาที (อาจเกิดจากความเครียดหรือเหนื่อย)` 
    };
    risks.push(`อัตราชีพจรขณะพักเต้นเร็วหรือช้ากว่าปกติ (${bpm} bpm)`);
    score -= 10;
  }

  // Overall Verdict
  let overall = { 
    label: 'สุขภาพฟันและร่างกายดีมาก (Low Risk)', 
    badge: 'bg-teal-50 text-teal-800 border-teal-200' 
  };
  if (score < 60) {
    overall = { 
      label: 'พบข้อควรระวังสุขภาพ (High Risk)', 
      badge: 'bg-rose-50 text-rose-800 border-rose-200' 
    };
  } else if (score < 85) {
    overall = { 
      label: 'สุขภาพโดยรวมดี มีข้อเฝ้าระวัง (Moderate Risk)', 
      badge: 'bg-amber-50 text-amber-800 border-amber-200' 
    };
  }

  // Celebrate on good score
  useEffect(() => {
    if (score >= 80) {
      try {
        confetti({
          particleCount: 50,
          spread: 65,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }
    }
  }, [score]);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-teal-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-2">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>ขั้นตอนที่ 6 จาก 6: สรุปผลการตรวจวิเคราะห์</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight">
              รายงานผลการตรวจสุขภาพช่องปากและร่างกาย
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-normal">
              วันที่บันทึกผล: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-teal-600" />
              <span>พิมพ์รายงาน</span>
            </button>
            <button
              onClick={onResetSession}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs shadow-teal-600/20"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ตรวจคนถัดไป</span>
            </button>
          </div>
        </div>

        {/* Hero Score & Character Banner */}
        <div className="my-6 p-6 rounded-3xl bg-gradient-to-r from-teal-50/90 via-emerald-50/60 to-cyan-50/80 border border-teal-200/80 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xs">
          
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white border border-teal-200 flex flex-col items-center justify-center text-center shadow-xs flex-shrink-0">
              <span className="text-3xl font-extrabold text-teal-600 font-mono leading-none">{score}</span>
              <span className="text-[10px] text-slate-400 font-medium mt-1">/ 100</span>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-teal-800/80 font-medium mb-1">
                <Award className="w-3.5 h-3.5 text-teal-600" />
                <span>คะแนนสุขภาพองค์รวม</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-teal-950">{overall.label}</div>
              <p className="text-xs text-slate-500 mt-1">
                วิเคราะห์ผลตรวจจากคุณสมบัติทางเคมีของน้ำลายและสัญญาณชีพ
              </p>
            </div>
          </div>

          <div className="flex-shrink-0">
            <MedicalReportIllustration className="w-36 h-36" />
          </div>

        </div>

        {/* 4 Health Dimension Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          
          {/* Dimension 1: Oral & Saliva pH */}
          <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 hover:border-teal-300 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <ToothSticker className="w-5 h-5" />
                <h4 className="text-sm font-bold text-teal-950">{phCategory.title}</h4>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                phCategory.level === 'safe' 
                  ? 'bg-teal-100 text-teal-800 border border-teal-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {phCategory.status}
              </span>
            </div>
            <div className="text-xs text-slate-700 mb-2">
              pH: <strong className="font-mono text-teal-950">{ph.toFixed(2)}</strong> | สีน้ำลาย: <strong className="text-teal-950">{colorName}</strong>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{phCategory.details}</p>
          </div>

          {/* Dimension 2: Hydration & TDS */}
          <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 hover:border-teal-300 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <SalivaDropSticker className="w-5 h-5" />
                <h4 className="text-sm font-bold text-teal-950">{tdsCategory.title}</h4>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                tdsCategory.level === 'safe' 
                  ? 'bg-teal-100 text-teal-800 border border-teal-200' 
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {tdsCategory.status}
              </span>
            </div>
            <div className="text-xs text-slate-700 mb-2">
              แร่ธาตุ: <strong className="font-mono text-teal-950">{tds.toFixed(0)} ppm</strong> | อุณหภูมิน้ำลาย: <strong className="font-mono text-teal-950">{salivaTemp.toFixed(1)}°C</strong>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{tdsCategory.details}</p>
          </div>

          {/* Dimension 3: Fever & Temperature */}
          <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 hover:border-teal-300 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-teal-600" />
                <h4 className="text-sm font-bold text-teal-950">{tempCategory.title}</h4>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                tempCategory.level === 'safe' 
                  ? 'bg-teal-100 text-teal-800 border border-teal-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {tempCategory.status}
              </span>
            </div>
            <div className="text-xs text-slate-700 mb-2">
              อุณหภูมิร่างกาย: <strong className="font-mono text-teal-950">{bodyTemp.toFixed(1)}°C</strong>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{tempCategory.details}</p>
          </div>

          {/* Dimension 4: Cardio & Vitals */}
          <div className="p-5 rounded-2xl bg-[#f7fdfc] border border-teal-100 hover:border-teal-300 transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-rose-600" />
                <h4 className="text-sm font-bold text-teal-950">{vitalsCategory.title}</h4>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                vitalsCategory.level === 'safe' 
                  ? 'bg-teal-100 text-teal-800 border border-teal-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {vitalsCategory.status}
              </span>
            </div>
            <div className="text-xs text-slate-700 mb-2">
              Heart Rate: <strong className="font-mono text-teal-950">{bpm} BPM</strong> | ออกซิเจน: <strong className="font-mono text-teal-950">{spo2}%</strong>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{vitalsCategory.details}</p>
          </div>

        </div>

        {/* Action Recommendation Box */}
        {risks.length > 0 && (
          <div className="p-5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-amber-950 mb-6 shadow-2xs">
            <div className="flex items-center gap-2 font-bold text-amber-900 mb-2">
              <Smile className="w-4 h-4 text-amber-700" />
              <span>คำแนะนำในการดูแลสุขภาพช่องปากและร่างกาย:</span>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-slate-700 leading-relaxed">
              {risks.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
              <li>แนะนำให้แปรงฟันอย่างน้อยวันละ 2 ครั้ง ดื่มน้ำสะอาดสม่ำเสมอ และตรวจสุขภาพฟันประจำปีครับ</li>
            </ul>
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-[11px] text-slate-400 text-center">
          * ข้อมูลจากการตรวจเป็นเพียงการคัดกรองเบื้องต้น ไม่สามารถใช้ทดแทนการวินิจฉัยทางการแพทย์โดยทันตแพทย์หรือแพทย์ผู้เชี่ยวชาญ
        </div>

      </div>

    </div>
  );
}
