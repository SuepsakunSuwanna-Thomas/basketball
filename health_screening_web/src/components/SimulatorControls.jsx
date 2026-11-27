import React from 'react';
import { Play, Sparkles, Shuffle, Radio, RotateCcw } from 'lucide-react';
import { ToothSticker } from './DentalStickers';

export default function SimulatorControls({ 
  currentStep, 
  onSimulateButtonPress, 
  onSimulateRandomData,
  onResetSession 
}) {
  return (
    <div className="bg-gradient-to-r from-teal-50/90 via-cyan-50/80 to-emerald-50/70 border border-teal-200/90 rounded-2xl p-4 mb-6 shadow-xs backdrop-blur-sm">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left info */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white border border-teal-200 flex items-center justify-center text-teal-600 shadow-2xs">
            <ToothSticker className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-teal-950">
                โหมดทดลองใช้งานบนเว็บ (Interactive Web Simulator)
              </h4>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                จำลอง ESP32
              </span>
            </div>
            <p className="text-xs text-teal-800/80 mt-0.5">
              คุณสามารถกดปุ่มจำลองการทำงาน หรือสุ่มตัวอย่างค่าตรวจวัดเพื่อดูการแปลผลวิเคราะห์โรคได้ทันที
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Simulate Physical Button Press on Board */}
          <button
            onClick={onSimulateButtonPress}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs shadow-xs shadow-teal-600/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            title="กดปุ่มจำลองเหมือนกับการกดปุ่มจริงบนบอร์ด ESP32 (GPIO 14)"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>จำลองกดปุ่มที่บอร์ด (ESP32)</span>
          </button>

          {/* Randomize Data */}
          <button
            onClick={onSimulateRandomData}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-teal-50/60 text-teal-900 rounded-xl text-xs border border-teal-200/90 transition-all cursor-pointer shadow-2xs"
            title="สุ่มเปลี่ยนค่าเซ็นเซอร์ (ทดสอบเคสปกติ, เป็นกรด, มีไข้, หัวใจเต้นเร็ว)"
          >
            <Shuffle className="w-3.5 h-3.5 text-teal-600" />
            <span>สุ่มเคสตัวอย่าง</span>
          </button>

          {/* Reset */}
          <button
            onClick={onResetSession}
            className="p-2 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl border border-slate-200 transition-all cursor-pointer shadow-2xs"
            title="เริ่มขั้นตอนใหม่ตั้งแต่ต้น"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
