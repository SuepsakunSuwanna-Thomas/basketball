import React from 'react';
import { Palette, Droplet, Zap, Thermometer, Heart, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Step8_Summary({ data, onNext, isSimulating }) {
  // Extract strictly measured values without fabricating numbers
  const hasColor = data?.color && data.color.color_name && data.color.color_name !== 'ยังไม่ได้ตรวจ';
  const colorName = hasColor ? data.color.color_name : 'ยังไม่ได้ตรวจ';
  const hex = hasColor ? (data.color.hex || '#E2E8F0') : '#E2E8F0';

  const hasPh = data?.saliva?.ph !== undefined && data?.saliva?.ph !== null && data?.saliva?.ph > 0;
  const phVal = hasPh ? parseFloat(data.saliva.ph) : null;
  const ph = hasPh ? phVal.toFixed(2) : '--';

  const hasTds = data?.saliva?.ec_tds !== undefined && data?.saliva?.ec_tds !== null;
  const tdsVal = hasTds ? parseFloat(data.saliva.ec_tds) : null;
  const tds = hasTds ? tdsVal.toFixed(0) : '--';

  const hasSalivaTemp = data?.saliva?.temp !== undefined && data?.saliva?.temp !== null && data?.saliva?.temp > -50;
  const salivaTempVal = hasSalivaTemp ? parseFloat(data.saliva.temp) : null;
  const salivaTemp = hasSalivaTemp ? salivaTempVal.toFixed(1) : '--';

  const hasVitals = data?.vitals?.bpm !== undefined && data?.vitals?.bpm !== null && data?.vitals?.bpm > 0;
  const bpm = hasVitals ? data.vitals.bpm : '--';
  const spo2 = hasVitals && data?.vitals?.spo2 ? data.vitals.spo2 : null;

  // 5 Checklist items strictly from real data
  const summaryItems = [
    {
      id: 1,
      title: 'สีของน้ำลาย',
      value: colorName,
      unit: '',
      colorDot: hasColor ? hex : null,
      icon: Palette,
      status: hasColor ? 'ตรวจวัดแล้ว' : 'ยังไม่ได้ตรวจ',
      badge: hasColor ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-slate-100 text-slate-500 border-slate-200',
    },
    {
      id: 2,
      title: 'กรด-ด่าง (pH)',
      value: ph,
      unit: hasPh ? 'pH' : '',
      icon: Droplet,
      status: !hasPh ? 'ยังไม่ได้ตรวจ' : (phVal >= 6.8 && phVal <= 7.5 ? 'สมดุลปกติ' : phVal < 6.8 ? 'กรด' : 'ด่าง'),
      badge: !hasPh ? 'bg-slate-100 text-slate-500 border-slate-200' : (phVal >= 6.8 && phVal <= 7.5 ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-amber-50 text-amber-700 border-amber-200'),
    },
    {
      id: 3,
      title: 'การนำไฟฟ้า (EC)',
      value: tds,
      unit: hasTds ? 'ppm' : '',
      icon: Zap,
      status: !hasTds ? 'ยังไม่ได้ตรวจ' : (tdsVal < 100 ? 'แห้ง' : 'เกลือแร่ปกติ'),
      badge: !hasTds ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-teal-50 text-teal-700 border-teal-200',
    },
    {
      id: 4,
      title: 'อุณหภูมิน้ำลาย',
      value: salivaTemp,
      unit: hasSalivaTemp ? '°C' : '',
      icon: Thermometer,
      status: hasSalivaTemp ? 'ตรวจวัดแล้ว' : 'ไม่ได้ต่อโพรบ / ยังไม่ตรวจ',
      badge: hasSalivaTemp ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-slate-100 text-slate-500 border-slate-200',
    },
    {
      id: 5,
      title: 'ชีพจรและออกซิเจนในเลือด',
      value: bpm,
      unit: hasVitals ? (spo2 ? `BPM (${spo2}%)` : 'BPM') : '',
      icon: Heart,
      status: hasVitals ? 'ตรวจวัดแล้ว' : 'ไม่ได้วางนิ้ว / ยังไม่ตรวจ',
      badge: hasVitals ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-slate-100 text-slate-500 border-slate-200',
    },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border border-teal-100 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all">
      
      {/* Background Soft Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/35 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto">
        
        {/* Header Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
            <span>ขั้นตอนที่ 7/7</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-teal-950 tracking-tight">
            สรุปผลการตรวจจริง
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            สรุปผลการตรวจวัดค่าทางชีวภาพและกายภาพทั้ง 5 รายการจากเซ็นเซอร์จริง
          </p>
        </div>

        {/* 5 Checklist Items */}
        <div className="space-y-3 mb-8">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div 
                key={item.id}
                className="p-4 rounded-2xl bg-teal-50/40 hover:bg-teal-50/70 border border-teal-100/80 transition-all flex items-center justify-between gap-4 shadow-2xs"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-teal-100 text-teal-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
                    <Icon className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-teal-950">{item.title}</div>
                    <div className="text-xs text-slate-400 font-medium">รายการตรวจวัดที่ {item.id}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {item.colorDot && (
                    <div 
                      className="w-5 h-5 rounded-full border border-teal-300 shadow-inner"
                      style={{ backgroundColor: item.colorDot }}
                    />
                  )}
                  <div className="text-right">
                    <span className="text-lg font-bold text-teal-950 font-mono">{item.value}</span>
                    {item.unit && <span className="text-xs text-slate-500 ml-1">{item.unit}</span>}
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${item.badge}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Trigger Card */}
        <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-teal-900">
            <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
            <span>ตรวจวัดข้อมูลเรียบร้อยแล้ว กดดูรายงานประเมินผลสุขภาพช่องปาก</span>
          </div>

          <button
            onClick={onNext}
            disabled={isSimulating}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <span>{isSimulating ? 'กำลังคำนวณผลจริง...' : 'ดูรายงานผลการตรวจ'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
