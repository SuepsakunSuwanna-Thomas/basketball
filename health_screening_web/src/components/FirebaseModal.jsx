import React, { useState } from 'react';
import { X, Database, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ToothSticker } from './DentalStickers';
import { saveFirebaseConfig } from '../firebase';

export default function FirebaseModal({ isOpen, onClose, currentConfig, onSaveConfig }) {
  if (!isOpen) return null;

  const [config, setConfig] = useState(currentConfig);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e) => {
    setConfig({
      ...config,
      [e.target.name]: e.target.value.trim(),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    saveFirebaseConfig(config);
    onSaveConfig(config);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-teal-950/30 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-teal-100 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-teal-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100">
              <ToothSticker className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-teal-950">ตั้งค่าการเชื่อมต่อคลาวด์ Firebase</h3>
              <p className="text-xs text-teal-700/80">เชื่อมต่อกับเครื่องตรวจ ESP32 เพื่อรับ-ส่งข้อมูลแบบ Real-time</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-teal-50 text-slate-400 hover:text-teal-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice for simulator */}
        <div className="mt-4 p-3.5 rounded-2xl bg-teal-50/80 border border-teal-100 text-xs text-teal-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-teal-950">ทดลองเล่นบนเว็บได้ทันที: </span>
            คุณสามารถเปิด "โหมดทดลองใช้งานบนเว็บ" เพื่อทดลองใช้งานและดูรายงานผลสุขภาพช่องปากได้ทันที 100% โดยไม่ต้องต่อคลาวด์
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-teal-900 mb-1">
              Database URL (สำหรับ Realtime Database) *
            </label>
            <input
              type="text"
              name="databaseURL"
              value={config.databaseURL || ''}
              onChange={handleChange}
              placeholder="https://your-project-id-default-rtdb.firebaseio.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-teal-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-teal-900 mb-1">
                API Key
              </label>
              <input
                type="text"
                name="apiKey"
                value={config.apiKey || ''}
                onChange={handleChange}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-teal-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-teal-900 mb-1">
                Project ID
              </label>
              <input
                type="text"
                name="projectId"
                value={config.projectId || ''}
                onChange={handleChange}
                placeholder="salivacare-station"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-teal-500 transition-colors"
              />
            </div>
          </div>

          <div className="text-[11px] text-teal-700/80 pt-1">
            <span className="font-medium text-teal-950">ตำแหน่งฐานข้อมูลที่ใช้งาน: </span>
            <code className="text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded-md border border-teal-100 font-mono">/health_station</code>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-teal-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer shadow-xs shadow-teal-600/20"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>บันทึกสำเร็จ!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>บันทึกการตั้งค่า</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
