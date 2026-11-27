import React from 'react';
import { X, CheckCircle2, AlertCircle, Sparkles, Printer, Droplet, Zap, Thermometer, HeartPulse, Palette, Smile, ShieldCheck } from 'lucide-react';
import { ToothSticker, SalivaDropSticker, MouthCareSticker } from './DentalStickers';

export default function UserGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-teal-950/40 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white border border-teal-100 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-teal-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center">
              <ToothSticker className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-teal-950">
                คู่มือการใช้งานระบบตรวจคัดกรองเบื้องต้น
              </h3>
              <p className="text-xs text-teal-700/80 font-normal">
                ขั้นตอนการตรวจสุขภาพช่องปากและร่างกาย 7 ขั้นตอนมาตรฐาน
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-teal-50 text-slate-400 hover:text-teal-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-6 space-y-5 text-slate-700 text-sm">
          
          {/* Quick Notice */}
          <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-200/80 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-teal-950 leading-relaxed">
              <span className="font-bold">คำแนะนำการใช้งาน: </span>
              ในแต่ละขั้นตอน ให้ปฏิบัติตามคำแนะนำบนหน้าจอให้เรียบร้อย จากนั้น <strong>กดปุ่มที่หน้าจอเว็บ หรือกดปุ่มบนตัวเครื่อง (GPIO 14)</strong> เพื่อเริ่มอ่านค่าทีละขั้นตอนครับ
            </div>
          </div>

          {/* 8 Steps Guide */}
          <div className="space-y-3.5">
            
            {/* Step 1 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                1/8
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">เตรียมตัวอย่างน้ำลาย</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • บ้วนปากด้วยน้ำสะอาด รอ 1-2 นาที<br/>
                  • เก็บน้ำลาย 3-5 มล. ใส่หลอดและปิดฝา
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-500 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                2/8
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">ตรวจวัดสี</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • ปิดฝาครอบให้สนิท เตรียมตรวจวัดสีและความขุ่นของน้ำลาย<br/>
                  • เซ็นเซอร์ TCS34725 จะฉายแสงเพื่อตรวจวิเคราะห์ความโปร่งแสงและตะกอน
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-700 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                3/7
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">ตรวจวัดกรด-ด่าง (pH)</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • จุ่มหัววัด pH ลงในน้ำลาย วางหัววัดให้นิ่ง รอจนค่าคงที่<br/>
                  • ประเมินความเสี่ยงต่อการเกิดเคลือบฟันสึกกร่อนและฟันผุ
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                4/7
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">ตรวจวัดการนำไฟฟ้า (EC)</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • จุ่มหัววัด EC ลงในน้ำลาย วางหัววัดให้นิ่ง รอจนค่าคงที่<br/>
                  • วิเคราะห์ความเข้มข้นของแร่ธาตุและอิเล็กโทรไลต์ในช่องปาก
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-500 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                5/7
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">วัดอุณหภูมิน้ำลาย</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • จุ่มหัววัดอุณหภูมิลงในตัวอย่างน้ำลาย รอจนกว่าค่าคงที่<br/>
                  • ตรวจจับอุณหภูมิตัวอย่างเพื่อการชดเชยค่าความถูกต้องทางเคมี
                </p>
              </div>
            </div>

            {/* Step 6 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                6/7
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">วัดชีพจร</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • วางนิ้วชี้บนเซนเซอร์ หายใจตามปกติ อยู่นิ่งจนค่าคงที่<br/>
                  • ตรวจจับอัตราการเต้นของหัวใจ (BPM) และออกซิเจนในเลือด (SpO2)
                </p>
              </div>
            </div>

            {/* Step 7 */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-teal-500 text-white font-bold flex items-center justify-center text-sm flex-shrink-0 shadow-xs">
                7/7
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-teal-950 text-base">สรุปผลการตรวจ & ประเมินความเสี่ยงโรคช่องปาก</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • แสดงผลสรุป 5 รายการ และการประเมินความเสี่ยงโรคช่องปาก<br/>
                  • แนะนำแนวทางการดูแลรักษา พร้อมปุ่มพิมพ์รายงานสรุปผล
                </p>
              </div>
            </div>

          </div>

          {/* Close button */}
          <div className="pt-4 border-t border-teal-100 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              เข้าใจแล้ว ปิดหน้าต่าง
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
