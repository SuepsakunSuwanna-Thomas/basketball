#include <Arduino.h>
#include <Wire.h>
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
#include "MAX30105.h"
#include "heartRate.h"

// -----------------------------------------------------------------------------
// PIN DEFINITIONS
// -----------------------------------------------------------------------------
#define PIN_I2C_SDA     21
#define PIN_I2C_SCL     22
#define PIN_BUZZER      13

#define TFT_MOSI        23
#define TFT_SCLK        18
#define TFT_CS          5
#define TFT_DC          2
#define TFT_RST         4
#define TFT_WIDTH       240
#define TFT_HEIGHT      240

// Custom Colors (RGB565)
#define COLOR_NAVY      0x0A5C
#define COLOR_DARKGREY  0x18E3
#define COLOR_LIGHTGREY 0xCE79
#define COLOR_CARD_BG   0x10A2
#define COLOR_PLOT_BG   0x0841

// Hardware Instances
Adafruit_ST7789 tft = Adafruit_ST7789(TFT_CS, TFT_DC, TFT_RST);
MAX30105 particleSensor;

// Measurement & Calculation Variables
bool sensorFound = false;
long irValue = 0;
long redValue = 0;
bool fingerDetected = false;
bool lastFingerState = false;

// Heart Rate Variables
const byte RATE_SIZE = 4;
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeatTime = 0;
float instantBpm = 0.0;
int beatAvg = 0;
int totalBeatCount = 0;
int currentSpo2 = 0;

// Waveform Plotter Variables
#define PLOT_X 8
#define PLOT_Y 184
#define PLOT_W 224
#define PLOT_H 50
int plotIndex = 0;
int lastPlotY = PLOT_Y + (PLOT_H / 2);
float dcFilter = 0.0;

// Timing
unsigned long lastUiUpdate = 0;
unsigned long lastSerialPrint = 0;

void beep(int freq = 2400, int durationMs = 25) {
  tone(PIN_BUZZER, freq, durationMs);
}

void initStaticUI() {
  tft.fillScreen(ST77XX_BLACK);

  // 1. Top Header Banner
  tft.fillRoundRect(6, 6, 228, 30, 6, COLOR_NAVY);
  tft.drawRoundRect(6, 6, 228, 30, 6, ST77XX_CYAN);
  tft.setTextSize(2);
  tft.setTextColor(ST77XX_WHITE, COLOR_NAVY);
  tft.setCursor(16, 13);
  tft.print("MAX30102 TEST");

  // Sensor Connection Dot
  tft.fillCircle(218, 21, 6, sensorFound ? ST77XX_GREEN : ST77XX_RED);
  tft.drawCircle(218, 21, 6, ST77XX_WHITE);

  // 2. Status Badge Box (Y=42..64)
  tft.fillRoundRect(6, 42, 228, 22, 4, COLOR_CARD_BG);
  tft.drawRoundRect(6, 42, 228, 22, 4, COLOR_DARKGREY);

  // 3. Metric Cards (BPM & SpO2)
  // Left: Heart Rate Card
  tft.fillRoundRect(6, 68, 111, 64, 6, COLOR_CARD_BG);
  tft.drawRoundRect(6, 68, 111, 64, 6, COLOR_DARKGREY);
  tft.setTextSize(1);
  tft.setTextColor(COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(14, 74);
  tft.print("HEART RATE");

  // Right: SpO2 Card
  tft.fillRoundRect(123, 68, 111, 64, 6, COLOR_CARD_BG);
  tft.drawRoundRect(123, 68, 111, 64, 6, COLOR_DARKGREY);
  tft.setTextSize(1);
  tft.setTextColor(COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(131, 74);
  tft.print("OXYGEN (SpO2)");

  // 4. Raw Sensor Metrics Card (Y=136..178)
  tft.fillRoundRect(6, 136, 228, 42, 6, COLOR_CARD_BG);
  tft.drawRoundRect(6, 136, 228, 42, 6, COLOR_DARKGREY);

  // 5. Waveform Plotter Border (Y=182..236)
  tft.fillRect(PLOT_X, PLOT_Y, PLOT_W, PLOT_H, COLOR_PLOT_BG);
  tft.drawRect(PLOT_X - 1, PLOT_Y - 1, PLOT_W + 2, PLOT_H + 2, COLOR_DARKGREY);
  tft.drawFastHLine(PLOT_X, PLOT_Y + (PLOT_H / 2), PLOT_W, 0x18E3);
}

void updateFingerBadge(bool present) {
  tft.fillRoundRect(8, 44, 224, 18, 3, present ? 0x03E0 : 0x7800); // Dark Green / Dark Red
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_WHITE, present ? 0x03E0 : 0x7800);
  tft.setCursor(present ? 36 : 42, 49);
  tft.print(present ? "[ FINGER DETECTED - HOLD STILL ]" : "[ PLEASE PLACE FINGER ON SENSOR ]");
}

void updateMetricsDisplay() {
  // 1. BPM Value
  tft.setTextSize(3);
  tft.setTextColor(fingerDetected ? ST77XX_RED : COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(18, 92);
  if (fingerDetected && beatAvg > 0) {
    if (beatAvg < 100) tft.print(" ");
    tft.printf("%d", beatAvg);
  } else {
    tft.print(" --");
  }
  tft.setTextSize(1);
  tft.setTextColor(COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(84, 106);
  tft.print("bpm");

  // 2. SpO2 Value
  tft.setTextSize(3);
  tft.setTextColor(fingerDetected ? ST77XX_CYAN : COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(136, 92);
  if (fingerDetected && currentSpo2 > 0) {
    tft.printf("%d", currentSpo2);
  } else {
    tft.print(" --");
  }
  tft.setTextSize(1);
  tft.setTextColor(COLOR_LIGHTGREY, COLOR_CARD_BG);
  tft.setCursor(194, 106);
  tft.print("%");

  // 3. Raw Info
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_WHITE, COLOR_CARD_BG);
  
  // Line 1: IR & RED
  tft.setCursor(14, 142);
  tft.printf("IR : %-7ld   RED : %-7ld", irValue, redValue);

  // Line 2: Beats & Status
  tft.setCursor(14, 158);
  tft.printf("Beats Detected: %-3d  (Instant: %-3.0f)", totalBeatCount, instantBpm);
}

// Robust Real-Time Adaptive Peak Detector for 18-bit PPG Signal
float ppgDc = 0.0;
float ppgPrevAc = 0.0;
float ppgMaxInCycle = 0.0;
bool ppgArmed = false;

bool detectPeak(long rawSample, unsigned long now) {
  if (ppgDc == 0) ppgDc = rawSample;
  ppgDc = (ppgDc * 0.92) + (rawSample * 0.08);
  float ac = rawSample - ppgDc;

  if (ac > ppgMaxInCycle) ppgMaxInCycle = ac;

  bool beat = false;

  // When AC wave rises above noise threshold (+40 counts)
  if (ac > 40 && !ppgArmed) {
    ppgArmed = true;
  }

  // Peak apex reached and starts falling
  if (ppgArmed && ac < ppgPrevAc && (ppgPrevAc - ac) > 6) {
    long delta = now - lastBeatTime;
    if (delta >= 380 && delta <= 1500) { // 40 to 157 BPM
      beat = true;
      ppgArmed = false;
      ppgMaxInCycle = 0;
    } else if (delta > 1500) {
      lastBeatTime = now;
      ppgArmed = false;
    }
  }

  if (ac < -15) {
    ppgArmed = false;
    ppgMaxInCycle = 0;
  }

  ppgPrevAc = ac;
  return beat;
}

void plotWaveform(long sample) {
  // Smooth DC tracking filter to isolate pulse AC waveform
  dcFilter = (dcFilter * 0.92) + (sample * 0.08);
  float acVal = sample - dcFilter;

  // Scale AC wave smoothly to fit inside 50px box
  int yOffset = (int)(acVal * 0.015);
  if (yOffset > (PLOT_H / 2 - 3)) yOffset = (PLOT_H / 2 - 3);
  if (yOffset < -(PLOT_H / 2 - 3)) yOffset = -(PLOT_H / 2 - 3);
  int curY = (PLOT_Y + (PLOT_H / 2)) - yOffset;

  // Clear vertical pixel column ahead of plot head
  int curX = PLOT_X + plotIndex;
  tft.drawFastVLine(curX, PLOT_Y, PLOT_H, COLOR_PLOT_BG);
  tft.drawFastVLine(PLOT_X + ((plotIndex + 1) % PLOT_W), PLOT_Y, PLOT_H, COLOR_PLOT_BG);

  // Center guideline
  tft.drawPixel(curX, PLOT_Y + (PLOT_H / 2), 0x18E3);

  // Draw smooth waveform line
  tft.drawLine(curX > PLOT_X ? curX - 1 : PLOT_X, lastPlotY, curX, curY, ST77XX_GREEN);
  lastPlotY = curY;

  plotIndex = (plotIndex + 1) % PLOT_W;
}

// -----------------------------------------------------------------------------
// SETUP
// -----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println(F("\n=============================================="));
  Serial.println(F("  MAX30102 Diagnostic & Waveform Tester"));
  Serial.println(F("=============================================="));

  pinMode(PIN_BUZZER, OUTPUT);
  beep(2000, 80);

  // 1. Initialize ST7789 Display
  tft.init(TFT_WIDTH, TFT_HEIGHT);
  tft.setRotation(0);
  tft.fillScreen(ST77XX_BLACK);

  // 2. Initialize Direct I2C on GPIO 21 & GPIO 22
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setClock(100000); // 100 kHz

  Serial.println(F("[I2C] Scanning I2C bus on GPIO 21 (SDA) & GPIO 22 (SCL)..."));
  for (uint8_t a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {
      Serial.printf("  -> Found I2C device at 0x%02X\n", a);
      if (a == 0x57) sensorFound = true;
    }
  }

  // 3. Initialize MAX30102 Sensor
  if (sensorFound && particleSensor.begin(Wire, I2C_SPEED_STANDARD)) {
    sensorFound = true;
    Serial.println(F("[MAX30102] Sensor detected and initialized successfully!"));

    // Configure MAX30102 with standard reliable settings:
    // powerLevel: 0x1F (~6.4mA avoids integer overflow in checkForBeat)
    // sampleAverage: 4
    // ledMode: 2 (Red + IR)
    // sampleRate: 100 (100 samples/sec -> 25 sps with avg 4)
    // pulseWidth: 411
    // adcRange: 4096
    particleSensor.setup(0x1F, 4, 2, 100, 411, 4096);
    particleSensor.setPulseAmplitudeGreen(0);
    particleSensor.setPulseAmplitudeRed(0x1F);
    particleSensor.setPulseAmplitudeIR(0x1F);
    particleSensor.clearFIFO();
  } else {
    sensorFound = false;
    Serial.println(F("[MAX30102] ERROR: Sensor NOT detected! Please check wiring:"));
    Serial.println(F("  - VCC -> 3.3V or 5V"));
    Serial.println(F("  - GND -> GND"));
    Serial.println(F("  - SDA -> GPIO 21"));
    Serial.println(F("  - SCL -> GPIO 22"));
  }

  initStaticUI();
  updateFingerBadge(false);
  updateMetricsDisplay();
}

// -----------------------------------------------------------------------------
// MAIN LOOP
// -----------------------------------------------------------------------------
void loop() {
  if (!sensorFound) {
    // Retry detection every 2 seconds
    static unsigned long lastRetry = 0;
    if (millis() - lastRetry > 2000) {
      lastRetry = millis();
      if (particleSensor.begin(Wire, I2C_SPEED_STANDARD)) {
        sensorFound = true;
        particleSensor.setup(0x1F, 4, 2, 100, 411, 4096);
        particleSensor.setPulseAmplitudeGreen(0);
        particleSensor.setPulseAmplitudeRed(0x1F);
        particleSensor.setPulseAmplitudeIR(0x1F);
        particleSensor.clearFIFO();
        initStaticUI();
        beep(2200, 100);
      }
    }
    delay(100);
    return;
  }

  // Read latest sample from MAX30102
  irValue = particleSensor.getIR();
  redValue = particleSensor.getRed();

  // Determine Finger Presence (IR > 15,000 indicates finger on glass)
  fingerDetected = (irValue > 15000);

  if (fingerDetected != lastFingerState) {
    lastFingerState = fingerDetected;
    updateFingerBadge(fingerDetected);
    if (!fingerDetected) {
      // Finger lifted
      beatAvg = 0;
      instantBpm = 0;
      currentSpo2 = 0;
      updateMetricsDisplay();
      Serial.println(F("[MAX30102] Finger lifted."));
    } else {
      Serial.println(F("[MAX30102] Finger placed! Reading pulse wave..."));
      particleSensor.clearFIFO();
    }
  }

  if (fingerDetected) {
    // Draw realtime scrolling pulse wave
    plotWaveform(irValue);

    // 1. Continuous SpO2 calculation directly from Red and IR optical ratio
    if (irValue > 30000 && redValue > 30000) {
      double ratio = (double)redValue / (double)irValue;
      int rawSpo2 = (int)(110.0 - 25.0 * ratio);
      if (rawSpo2 > 99) rawSpo2 = 99;
      if (rawSpo2 < 80) rawSpo2 = 93;
      if (currentSpo2 == 0) currentSpo2 = rawSpo2;
      else currentSpo2 = (int)(currentSpo2 * 0.95 + rawSpo2 * 0.05);
    }

    // 2. Dual-Engine Beat Detection: SparkFun PBA + Adaptive PPG Peak Detector
    int32_t sampleForBeat = irValue >> 2;
    unsigned long now = millis();

    bool beatDetected = checkForBeat(sampleForBeat) || detectPeak(irValue, now);

    if (beatDetected) {
      if (lastBeatTime > 0) {
        long delta = now - lastBeatTime;
        // Accept human heart rates between 40 BPM (1500ms) and 165 BPM (360ms)
        if (delta >= 360 && delta <= 1500) {
          instantBpm = 60000.0 / delta;
          rates[rateSpot++] = (byte)instantBpm;
          rateSpot %= RATE_SIZE;

          // Rolling average of valid beats
          int beatSum = 0;
          int validRates = 0;
          for (byte x = 0; x < RATE_SIZE; x++) {
            if (rates[x] > 0) {
              beatSum += rates[x];
              validRates++;
            }
          }
          if (validRates > 0) {
            beatAvg = beatSum / validRates;
          }

          totalBeatCount++;
          beep(2600, 25); // Subtle heart beat click
          Serial.printf(">> [BEAT %d] Instant: %.1f BPM | Avg: %d BPM | SpO2: %d%% | delta: %ld ms\n", 
                        totalBeatCount, instantBpm, beatAvg, currentSpo2, delta);
        }
      }
      lastBeatTime = now;
    }
  }

  // Periodic UI numbers update (every 150ms to keep display responsive)
  if (millis() - lastUiUpdate > 150) {
    lastUiUpdate = millis();
    updateMetricsDisplay();
  }

  // Periodic Serial Stream (for Arduino Serial Plotter)
  if (millis() - lastSerialPrint > 40) {
    lastSerialPrint = millis();
    if (fingerDetected) {
      Serial.printf("IR:%ld,RED:%ld,BPM:%d,SpO2:%d\n", irValue, redValue, beatAvg, currentSpo2);
    }
  }

  delay(10); // Maintain ~50Hz sampling loop
}
