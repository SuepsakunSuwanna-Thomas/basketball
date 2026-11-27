import React from 'react';
import { Wifi, WifiOff, Settings, RotateCcw, Sparkles, BookOpen } from 'lucide-react';
import { ToothSticker, SalivaDropSticker } from './DentalStickers';

export default function Header({ 
  isSimulator, 
  setIsSimulator, 
  isFirebaseConnected, 
  onOpenSettings, 
  onOpenGuide,
  onResetSession,
  currentStep
}) {
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-teal-100 sticky top-0 z-40 px-4 lg:px-8 py-3.5 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Brand / Logo with cute Tooth & Saliva Sticker */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100 border border-teal-200/80 flex items-center justify-center shadow-xs">
              <ToothSticker className="w-8 h-8 animate-bob" />
            </div>
            <div className="absolute -bottom-1 -right-1">
              <SalivaDropSticker className="w-5 h-5" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-teal-950 tracking-tight flex items-center gap-1.5">
                <span>SalivaCare</span>
                <span className="text-teal-600 text-xs font-normal px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200/80">
                  ตรวจสุขภาพช่องปาก
                </span>
              </h1>
            </div>
            <p className="text-xs text-teal-700/80 font-normal mt-0.5">
              ระบบดูแลและตรวจวิเคราะห์สุขภาพน้ำลายเพื่อทุกคนในครอบครัว
            </p>
          </div>
        </div>

        {/* Right Status Controls */}
        <div className="flex items-center flex-wrap gap-2">
          
          {/* Simulator Toggle Badge */}
          <button
            onClick={() => setIsSimulator(!isSimulator)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              isSimulator 
                ? 'bg-amber-50/90 border-amber-200/90 text-amber-800 hover:bg-amber-100/80' 
                : 'bg-teal-50/80 border-teal-200 text-teal-800 hover:bg-teal-100'
            }`}
            title="สลับโหมดทดลองเล่นบนเว็บ"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>{isSimulator ? 'โหมดทดลองใช้งานบนเว็บ' : 'เชื่อมต่อเครื่องตรวจจริง'}</span>
          </button>

          {/* Firebase Connection Status */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border ${
            isFirebaseConnected 
              ? 'bg-teal-50 border-teal-200 text-teal-700' 
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            {isFirebaseConnected ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                <Wifi className="w-3.5 h-3.5 text-teal-600" />
                <span>คลาวด์ออนไลน์</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-slate-400" />
                <span>ออฟไลน์</span>
              </>
            )}
          </div>

          {/* User Guide Button */}
          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold rounded-xl border border-teal-200 transition-all cursor-pointer shadow-2xs"
              title="เปิดดูขั้นตอนและคู่มือการใช้งานเครื่อง"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-700" />
              <span>คู่มือการใช้งาน</span>
            </button>
          )}

          {/* Reset Session Button */}
          <button
            onClick={onResetSession}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs rounded-xl border border-slate-200 hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
            title="เริ่มขั้นตอนใหม่ตั้งแต่ต้น"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>เริ่มใหม่</span>
          </button>

          {/* Settings Modal Button */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 bg-white hover:bg-teal-50 text-slate-600 hover:text-teal-800 rounded-xl border border-slate-200 hover:border-teal-200 transition-all cursor-pointer shadow-2xs"
            title="ตั้งค่าระบบ"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
}
