import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StepGuide from './components/StepGuide';
import FirebaseModal from './components/FirebaseModal';
import SimulatorControls from './components/SimulatorControls';
import UserGuideModal from './components/UserGuideModal';

// Step Cards (Screens 1 to 10 - without Body Temp)
import Step0_Welcome from './components/StepCards/Step0_Welcome';
import Step1_Sample from './components/StepCards/Step1_Sample';
import Step2_Color from './components/StepCards/Step2_Color';
import Step3_PH from './components/StepCards/Step3_PH';
import Step4_EC from './components/StepCards/Step4_EC';
import Step5_SalivaTemp from './components/StepCards/Step5_SalivaTemp';
import Step7_Pulse from './components/StepCards/Step7_Pulse';
import Step8_Summary from './components/StepCards/Step8_Summary';
import Step9_Assessment from './components/StepCards/Step9_Assessment';
import Step10_ThankYou from './components/StepCards/Step10_ThankYou';

import { 
  getSavedFirebaseConfig, 
  initFirebase, 
  subscribeToHealthStation, 
  sendStationCommand, 
  pushSensorData 
} from './firebase';

export default function App() {
  // Real Hardware Mode is primary
  const [isSimulator, setIsSimulator] = useState(false);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [firebaseConfig, setFirebaseConfig] = useState(getSavedFirebaseConfig());

  // Current Screen / Step (0 to 9)
  const [currentStep, setCurrentStep] = useState(0);
  const [isMeasuring, setIsMeasuring] = useState(false);

  // Health Data State - Pure Real Data, initialized to empty (null)
  const [data, setData] = useState({
    color: null,
    saliva: null,
    vitals: null,
  });

  // Initialize Firebase when config is provided
  useEffect(() => {
    if (firebaseConfig?.databaseURL) {
      const db = initFirebase(firebaseConfig);
      if (db) {
        setIsFirebaseConnected(true);
        const unsubscribe = subscribeToHealthStation((remoteData) => {
          if (!remoteData) return;

          // If hardware sent a step update
          if (remoteData.session?.step !== undefined && !isSimulator) {
            setCurrentStep(remoteData.session.step);
          }

          // If hardware sent real sensor readings
          if (remoteData.data) {
            setData((prev) => ({
              ...prev,
              ...remoteData.data,
            }));
          }
        });

        return () => {
          if (typeof unsubscribe === 'function') unsubscribe();
        };
      } else {
        setIsFirebaseConnected(false);
      }
    }
  }, [firebaseConfig, isSimulator]);

  // Handle Step Advancement & Sensor Reading
  const handleConfirmAndMeasure = async () => {
    setIsMeasuring(true);

    if (isSimulator) {
      setTimeout(() => {
        setIsMeasuring(false);

        // Advance to next step (0 through 9)
        let nextStep = currentStep + 1;
        if (nextStep > 9) nextStep = 0;
        setCurrentStep(nextStep);

        if (isFirebaseConnected) {
          sendStationCommand('next_step', nextStep);
        }
      }, 1000);
    } else {
      // In Hardware mode, send trigger to Firebase for ESP32 to take reading
      await sendStationCommand('measure', currentStep);
      setTimeout(() => {
        setIsMeasuring(false);
        // Advance step if hardware didn't already
        let nextStep = currentStep + 1;
        if (nextStep > 9) nextStep = 0;
        setCurrentStep(nextStep);
      }, 2500);
    }
  };

  // Simulate pressing physical button on ESP32 (GPIO 14)
  const handleSimulateButtonPress = () => {
    handleConfirmAndMeasure();
  };

  // Randomize realistic test cases for demonstration
  const handleSimulateRandomData = () => {
    const cases = [
      {
        color: { r: 190, g: 195, b: 200, c: 960, hex: '#F0F5FA', color_name: 'ใสปกติ' },
        saliva: { ph: 7.25, ec_tds: 320, temp: 36.6 },
        vitals: { bpm: 72, spo2: 99 },
      },
      {
        color: { r: 210, g: 190, b: 140, c: 680, hex: '#FFF2C5', color_name: 'เหลืองอ่อน/มีตะกอน' },
        saliva: { ph: 6.40, ec_tds: 580, temp: 38.2 },
        vitals: { bpm: 104, spo2: 96 },
      },
      {
        color: { r: 180, g: 180, b: 180, c: 750, hex: '#EAEAEA', color_name: 'ขุ่นเล็กน้อย' },
        saliva: { ph: 6.85, ec_tds: 410, temp: 36.9 },
        vitals: { bpm: 78, spo2: 98 },
      },
    ];

    const pick = cases[Math.floor(Math.random() * cases.length)];
    setData(pick);
    if (isFirebaseConnected) {
      pushSensorData(pick);
    }
  };

  // Reset entire test session back to welcome screen (Screen 1)
  const handleResetSession = () => {
    setCurrentStep(0);
    setIsMeasuring(false);
    setData({
      color: null,
      saliva: null,
      vitals: null,
    });
    if (isFirebaseConnected) {
      sendStationCommand('reset', 0);
    }
  };

  // Render current active step component (Screens 1 to 10)
  const renderCurrentStepComponent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Step0_Welcome 
            onNext={handleConfirmAndMeasure} 
            isSimulating={isMeasuring} 
          />
        );
      case 1:
        return (
          <Step1_Sample 
            onConfirmAndMeasure={handleConfirmAndMeasure} 
            isMeasuring={isMeasuring} 
          />
        );
      case 2:
        return (
          <Step2_Color
            colorData={data.color}
            onConfirmAndMeasure={handleConfirmAndMeasure}
            isMeasuring={isMeasuring}
          />
        );
      case 3:
        return (
          <Step3_PH
            salivaData={data.saliva}
            onConfirmAndMeasure={handleConfirmAndMeasure}
            isMeasuring={isMeasuring}
          />
        );
      case 4:
        return (
          <Step4_EC
            salivaData={data.saliva}
            onConfirmAndMeasure={handleConfirmAndMeasure}
            isMeasuring={isMeasuring}
          />
        );
      case 5:
        return (
          <Step5_SalivaTemp
            salivaData={data.saliva}
            onConfirmAndMeasure={handleConfirmAndMeasure}
            isMeasuring={isMeasuring}
          />
        );
      case 6:
        return (
          <Step7_Pulse
            vitalsData={data.vitals}
            onConfirmAndMeasure={handleConfirmAndMeasure}
            isMeasuring={isMeasuring}
          />
        );
      case 7:
        return (
          <Step8_Summary 
            data={data} 
            onNext={handleConfirmAndMeasure} 
            isSimulating={isMeasuring} 
          />
        );
      case 8:
        return (
          <Step9_Assessment 
            data={data} 
            onNext={handleConfirmAndMeasure} 
            onResetSession={handleResetSession} 
          />
        );
      case 9:
        return (
          <Step10_ThankYou 
            onResetSession={handleResetSession} 
          />
        );
      default:
        return (
          <Step0_Welcome 
            onNext={handleConfirmAndMeasure} 
            isSimulating={isMeasuring} 
          />
        );
    }
  };

  return (
    <div 
      className="min-h-screen bg-transparent text-slate-800 flex flex-col selection:bg-teal-500 selection:text-white transition-all duration-200"
      style={{ fontFamily: "'IBM Plex Sans Thai', sans-serif" }}
    >
      
      {/* Top Header */}
      <Header
        isSimulator={isSimulator}
        setIsSimulator={setIsSimulator}
        isFirebaseConnected={isFirebaseConnected}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onResetSession={handleResetSession}
        currentStep={currentStep}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Interactive Simulator Bar (Shows only when simulator toggled) */}
        {isSimulator && (
          <SimulatorControls
            currentStep={currentStep}
            onSimulateButtonPress={handleSimulateButtonPress}
            onSimulateRandomData={handleSimulateRandomData}
            onResetSession={handleResetSession}
          />
        )}

        {/* Step-by-Step Visual Stepper Guide (Steps 1 to 7) */}
        <StepGuide
          currentStep={currentStep}
          onSelectStep={(step) => {
            setCurrentStep(step);
            if (isFirebaseConnected) {
              sendStationCommand('set_step', step);
            }
          }}
        />

        {/* Active Step Content */}
        <div className="transition-all duration-300">
          {renderCurrentStepComponent()}
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-teal-100 bg-white/80 backdrop-blur-xs py-4 px-4 text-center text-xs text-teal-800/80">
        SalivaCare &bull; ระบบตรวจคัดกรองสุขภาพช่องปากและร่างกาย &copy; 2026
      </footer>

      {/* User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Firebase Settings Modal */}
      <FirebaseModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentConfig={firebaseConfig}
        onSaveConfig={(newCfg) => setFirebaseConfig(newCfg)}
      />

    </div>
  );
}
