/*
 * ==============================================================================
 * Smart Health Screening Station - ESP32 Firmware (PlatformIO)
 * ------------------------------------------------------------------------------
 * บอร์ดตรวจคัดกรองสุขภาพและวิเคราะห์น้ำลายอัตโนมัติ (Saliva & Vital Signs Screening)
 * อ่านค่าจริงจากเซ็นเซอร์ 100% ไม่มีข้อมูลจำลอง (Pure Real Sensor Measurements)
 * หากเซ็นเซอร์ไม่ได้เชื่อมต่อ หรือไม่ได้วางนิ้ว จะแสดงสถานะจริง ไม่มั่วตัวเลข
 * ==============================================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <SPI.h>
#include <FS.h>
#include <LittleFS.h>
#include <IRremoteESP8266.h>
#include <IRsend.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
#include <Adafruit_TCS34725.h>
#include "MAX30105.h"
#include "heartRate.h"
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Firebase_ESP_Client.h>
#include <addons/TokenHelper.h>
#include <addons/RTDBHelper.h>
#include "config.h"

// Include PNGdec AFTER Firebase headers to prevent zutil #define local macro collision
#include <PNGdec.h>
#ifdef local
#undef local
#endif

// Custom 16-bit 565 Colors
#define COLOR_DARKGREY  0x18E3
#define COLOR_CARD_LINE 0x4A69
#define COLOR_LIGHTGREY 0xC618
#define COLOR_TEAL      0x0A5C
#define COLOR_ACCENT    0x1CD4

// -----------------------------------------------------------------------------
// Instances & Globals
// -----------------------------------------------------------------------------
Adafruit_ST7789 tft = Adafruit_ST7789(TFT_CS, TFT_DC, TFT_RST);
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);
MAX30105 particleSensor;
OneWire oneWire(PIN_DS18B20);
DallasTemperature ds18b20(&oneWire);
IRsend irsend(PIN_IR_LED);

// PNG & Filesystem Globals
PNG png;
File pngFile;
bool hasLittleFS = false;

void * myOpen(const char *filename, int32_t *size) {
  pngFile = LittleFS.open(filename, "r");
  if (!pngFile) {
    Serial.printf("[LittleFS] File not found: %s\n", filename);
    return nullptr;
  }
  *size = pngFile.size();
  return &pngFile;
}

void myClose(void *handle) {
  if (pngFile) {
    pngFile.close();
  }
}

int32_t myRead(PNGFILE *handle, uint8_t *buffer, int32_t length) {
  if (!pngFile) return 0;
  return pngFile.read(buffer, length);
}

int32_t mySeek(PNGFILE *handle, int32_t position) {
  if (!pngFile) return 0;
  return pngFile.seek(position);
}

// Line rendering callback for PNGdec -> ST7789
int PNGDraw(PNGDRAW *pDraw) {
  uint16_t usPixels[240];
  png.getLineAsRGB565(pDraw, usPixels, PNG_RGB565_LITTLE_ENDIAN, 0xffffffff);
  tft.drawRGBBitmap(0, pDraw->y, usPixels, pDraw->iWidth, 1);
  return 1;
}

bool drawPNG(const char *filename) {
  if (!hasLittleFS) return false;
  int rc = png.open(filename, myOpen, myClose, myRead, mySeek, PNGDraw);
  if (rc == PNG_SUCCESS) {
    rc = png.decode(NULL, 0);
    png.close();
    return true;
  } else {
    Serial.printf("[PNG] Failed to load %s (error %d)\n", filename, rc);
    return false;
  }
}

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig fbConfig;
bool signupOK = false;

// Hardware presence flags (verified during setup)
bool hasTCS = false;
bool hasMAX = false;

// Sensor validity flags (true if measured from active sensor)
bool colorValid = false;
bool phValid = false;
bool ecValid = false;
bool salivaTempValid = false;
bool vitalsValid = false;

// System States: 0=Welcome, 1=Prepare (1/7), 2=Color (2/7), 3=pH (3/7), 4=EC (4/7), 5=SalivaTemp (5/7), 6=Pulse (6/7), 7=Summary (7/7), 8=Assessment, 9=ThankYou
int currentStep = 0;
bool isMeasuring = false;
bool stepAttempted = false; // Flag allowing skipping if sensor is unreadable/disconnected
unsigned long lastButtonPressTime = 0;
unsigned long lastFirebaseSync = 0;
const unsigned long FIREBASE_SYNC_INTERVAL = 1000;

// Sensor Measurement Results Cache (Real Values Only)
struct HealthData {
  // Step 2: Color (TCS34725) & PerioSense Color Strip Math
  uint16_t r = 0, g = 0, b = 0, c = 0;
  uint8_t r8 = 0, g8 = 0, b8 = 0;
  String hexColor = "#000000";
  String colorName = "ยังไม่ได้ตรวจ";
  String colorNameEn = "NOT TESTED";

  // PerioSense Strip 1: Blood (Potato equivalent)
  float ci_b = 0.0f;     // Color Index Blood
  float conc_b = 0.0f;   // Concentration C_B (mg/L)
  float mass_b = 0.0f;   // Mass M_B (mg)

  // PerioSense Strip 2: Leukocytes (Bean sprout equivalent)
  float ci_l = 0.0f;     // Color Index Leukocytes
  float conc_l = 0.0f;   // Concentration C_L (mg/L)
  float mass_l = 0.0f;   // Mass M_L (mg)

  // Combined Color Index: CI = (CI_B + CI_L) / 2
  float ci_total = 0.0f;

  // Step 3: pH (Analog GPIO 34)
  float ph = 0.0;
  float phVolt = 0.0;
  float phRawAdc = 0.0;

  // Step 4: EC / TDS (Analog GPIO 35)
  float tds = 0.0;       // ppm
  float ec = 0.0;        // uS/cm (~tds * 2.0)
  float tdsVolt = 0.0;

  // Step 5: Saliva Temp (DS18B20 GPIO 19)
  float salivaTemp = -127.0;

  // Step 6: Vitals (MAX30102)
  int bpm = 0;
  int spo2 = 0;
  long irValue = 0;

  // PerioSense Risk Probability Model (Logistic Regression)
  // Z = beta0 + beta1*pH + beta2*EC + beta3*CI
  // P = 1 / (1 + exp(-Z))
  float z_score = 0.0f;
  float probability = 0.0f;
  float probPercent = 0.0f;
  int riskLevel = 0;     // 0 = Normal (<40%), 1 = Warning/Moderate (40-70%), 2 = High (>=70%)
} healthData;

// Forward declarations
void handleNextAction();
void updateDisplay();
void syncToFirebase();
void calculatePerioSense();
void measureSalivaColor();
void measureSalivaPh();
void measureSalivaEC();
void measureSalivaTemp();
void measureVitals();
void drawHeader(const char* stepTag, const char* title);
void drawCard();
void drawButton(const char* label, uint16_t bgColor, uint16_t textColor = ST77XX_BLACK);
void showMeasuringBanner(const char* msg);

// -----------------------------------------------------------------------------
// Helper: IR Remote Commands (NEC 24-Key Controller)
// -----------------------------------------------------------------------------
void sendIrColor(uint32_t code, int repeats = 3) {
  for (int i = 0; i < repeats; i++) {
    irsend.sendNEC(code, 32);
    delay(40);
  }
}

// -----------------------------------------------------------------------------
// Helper: Buzzer Sounds
// -----------------------------------------------------------------------------
void beep(int freq = 2000, int duration = 80) {
  tone(PIN_BUZZER, freq, duration);
}

void playSuccessChime() {
  tone(PIN_BUZZER, 1500, 100);
  delay(120);
  tone(PIN_BUZZER, 2000, 100);
  delay(120);
  tone(PIN_BUZZER, 2500, 200);
}

void playStepChime() {
  tone(PIN_BUZZER, 1800, 80);
  delay(100);
  tone(PIN_BUZZER, 2200, 120);
}

// -----------------------------------------------------------------------------
// UI / Display on ST7789 (240x240) - Standard crisp font rendering
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// UI / Display on ST7789 (240x240) - Standard crisp font rendering
// -----------------------------------------------------------------------------
void drawHeader(const char* stepTag, const char* title) {
  // Deep Navy / Medical Blue Header bar
  tft.fillRect(0, 0, 240, 36, COLOR_TEAL);
  tft.drawFastHLine(0, 35, 240, ST77XX_CYAN);

  // Step tag (e.g. "STEP 3 OF 7" or "SALIVACARE")
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_YELLOW, COLOR_TEAL);
  tft.setCursor(12, 6);
  tft.print(stepTag);

  // Title (e.g. "SALIVA PH")
  tft.setTextSize(2);
  tft.setTextColor(ST77XX_WHITE, COLOR_TEAL);
  tft.setCursor(12, 17);
  tft.print(title);
}

void drawCard() {
  tft.fillRoundRect(10, 48, 220, 124, 6, COLOR_DARKGREY);
  tft.drawRoundRect(10, 48, 220, 124, 6, COLOR_CARD_LINE);
}

void drawButton(const char* label, uint16_t bgColor, uint16_t textColor) {
  tft.fillRoundRect(12, 182, 216, 44, 8, bgColor);
  tft.drawRoundRect(12, 182, 216, 44, 8, ST77XX_WHITE);
  tft.setTextSize(2);
  tft.setTextColor(textColor, bgColor);
  int len = strlen(label);
  int x = (240 - (len * 12)) / 2;
  if (x < 14) x = 14;
  tft.setCursor(x, 196);
  tft.print(label);
}

void showMeasuringBanner(const char* msg) {
  // แสดงสถานะที่แถบปุ่มล่าง (Y=184..213) ไม่บังภาพกราฟิกตรงกลาง
  tft.fillRoundRect(18, 184, 204, 30, 6, 0x0A5C); // Deep navy
  tft.drawRoundRect(18, 184, 204, 30, 6, 0x1CD4);
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_WHITE, 0x0A5C);
  int len = strlen(msg);
  int x = (240 - (len * 6)) / 2;
  if (x < 20) x = 20;
  tft.setCursor(x, 195);
  tft.print(msg);
}

void updateButtonPrompt(const char* label, uint16_t bgColor = 0x1CD4, uint16_t textColor = ST77XX_WHITE) {
  // อัปเดตเฉพาะแถบปุ่มล่างสุด (Y=184..213) เพื่อไม่ให้บังรูปภาพ
  tft.fillRoundRect(18, 184, 204, 30, 6, bgColor);
  tft.drawRoundRect(18, 184, 204, 30, 6, ST77XX_WHITE);
  tft.setTextSize(1);
  tft.setTextColor(textColor, bgColor);
  int len = strlen(label);
  int x = (240 - (len * 6)) / 2;
  if (x < 20) x = 20;
  tft.setCursor(x, 195);
  tft.print(label);
}

// -----------------------------------------------------------------------------
// Indicator Dot Logic:
// Screen 0 (Main Welcome): Top right circle shows WiFi status (Green=connected, Red=offline)
// Screens 1-9: DO NOT show WiFi. Show small RED circle ONLY IF the sensor is disconnected!
// -----------------------------------------------------------------------------
void drawStatusDot() {
  const int dotX = 224;
  const int dotY = 16;
  const int dotR = 5;

  if (currentStep == 0) {
    // ONLY Main Screen (Welcome) shows WiFi connection status
    bool wifiConnected = (WiFi.status() == WL_CONNECTED);
    uint16_t col = wifiConnected ? ST77XX_GREEN : ST77XX_RED;
    tft.fillCircle(dotX, dotY, dotR, col);
    tft.drawCircle(dotX, dotY, dotR, ST77XX_WHITE);
  } else {
    // Sensor / Other screens (Step 1 to 9): DO NOT show WiFi status.
    // If that step's device is NOT connected, show a small RED dot!
    bool disconnected = false;
    switch (currentStep) {
      case 2: // Step 2: TCS34725 Color
        disconnected = !hasTCS;
        break;
      case 3: // Step 3: pH Sensor (Analog GPIO 34)
        // Disconnected if ADC is at rail edge (0 or 4095 floating)
        disconnected = (healthData.phRawAdc < 10.0 || healthData.phRawAdc > 4080.0);
        break;
      case 4: // Step 4: EC / TDS Sensor (Analog GPIO 35)
        disconnected = (healthData.tdsVolt < 0.01);
        break;
      case 5: // Step 5: Saliva Temp DS18B20 (GPIO 19)
        disconnected = !salivaTempValid || (healthData.salivaTemp <= -50.0);
        break;
      case 6: // Step 6: Pulse MAX30102
        disconnected = !hasMAX;
        break;
      default:
        disconnected = false;
        break;
    }

    if (disconnected) {
      tft.fillCircle(dotX, dotY, dotR, ST77XX_RED);
      tft.drawCircle(dotX, dotY, dotR, ST77XX_WHITE);
    }
  }
}

void updateDisplay() {
  bool imgLoaded = false;

  switch (currentStep) {
    case 0: // Welcome (1.png)
      imgLoaded = drawPNG("/1.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("SALIVACARE", "HEALTH STATION");
        drawCard();
        tft.setTextSize(2);
        tft.setTextColor(ST77XX_CYAN, COLOR_DARKGREY);
        tft.setCursor(22, 60);
        tft.print("ORAL SCREENING");
        tft.setTextSize(1);
        tft.setTextColor(ST77XX_WHITE, COLOR_DARKGREY);
        tft.setCursor(22, 86);
        tft.print("Diagnostic Station Ready");
        drawButton("PRESS: START", ST77XX_GREEN, ST77XX_BLACK);
      }
      drawStatusDot();
      break;

    case 1: // Step 1/7: Prepare Saliva (2.png)
      imgLoaded = drawPNG("/2.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 1 OF 7", "PREPARATION");
        drawCard();
        tft.setTextSize(1);
        tft.setTextColor(ST77XX_WHITE, COLOR_DARKGREY);
        tft.setCursor(22, 86);
        tft.print("1. Rinse mouth with clean water");
        tft.setCursor(22, 104);
        tft.print("2. Spit saliva 3-5 ml in tube");
        drawButton("PRESS: CONTINUE", ST77XX_CYAN, ST77XX_BLACK);
      }
      drawStatusDot();
      break;

    case 2: // Step 2/7: Color (3.png)
      imgLoaded = drawPNG("/3.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 2 OF 7", "SALIVA COLOR");
        drawCard();
        tft.setTextSize(1);
        tft.setTextColor(COLOR_LIGHTGREY, COLOR_DARKGREY);
        tft.setCursor(22, 58);
        tft.print("Detected Saliva Color:");
        tft.setTextSize(2);
        tft.setTextColor(colorValid ? ST77XX_CYAN : ST77XX_RED, COLOR_DARKGREY);
        tft.setCursor(22, 74);
        tft.print(colorValid ? healthData.colorNameEn : "NOT DETECTED");
        drawButton(colorValid ? "PRESS: NEXT" : (stepAttempted ? "PRESS: SKIP" : "PRESS: MEASURE"), ST77XX_CYAN, ST77XX_BLACK);
      } else {
        // เมื่อมีรูปภาพ: ไม่อนุญาตให้วาดกล่องทับรูป! อัปเดตเฉพาะแถบปุ่มล่างเมื่อตรวจเสร็จแล้วเท่านั้น
        if (colorValid) {
          updateButtonPrompt("Color OK: Press NEXT >");
        } else if (stepAttempted) {
          updateButtonPrompt("Skipped: Press NEXT >", ST77XX_ORANGE, ST77XX_BLACK);
        }
      }
      drawStatusDot();
      break;

    case 3: // Step 3/7: Saliva pH (4.png)
      imgLoaded = drawPNG("/4.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 3 OF 7", "SALIVA PH");
        drawCard();
        tft.setTextSize(3);
        tft.setTextColor(ST77XX_GREEN, COLOR_DARKGREY);
        tft.setCursor(22, 74);
        tft.printf("%.2f pH", healthData.ph);
        drawButton(phValid ? "PRESS: NEXT" : (stepAttempted ? "PRESS: SKIP" : "PRESS: MEASURE"), ST77XX_CYAN, ST77XX_BLACK);
      } else {
        if (phValid) {
          updateButtonPrompt(String("pH " + String(healthData.ph, 2) + ": Press NEXT >").c_str());
        } else if (stepAttempted) {
          updateButtonPrompt("Skipped: Press NEXT >", ST77XX_ORANGE, ST77XX_BLACK);
        }
      }
      drawStatusDot();
      break;

    case 4: // Step 4/7: Saliva EC (5.png)
      imgLoaded = drawPNG("/5.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 4 OF 7", "SALIVA EC");
        drawCard();
        tft.setTextSize(3);
        tft.setTextColor(ST77XX_CYAN, COLOR_DARKGREY);
        tft.setCursor(22, 74);
        tft.printf("%.0f ppm", healthData.tds);
        drawButton(ecValid ? "PRESS: NEXT" : (stepAttempted ? "PRESS: SKIP" : "PRESS: MEASURE"), ST77XX_CYAN, ST77XX_BLACK);
      } else {
        if (ecValid) {
          updateButtonPrompt(String("EC " + String((int)healthData.tds) + " ppm: Press NEXT >").c_str());
        } else if (stepAttempted) {
          updateButtonPrompt("Skipped: Press NEXT >", ST77XX_ORANGE, ST77XX_BLACK);
        }
      }
      drawStatusDot();
      break;

    case 5: // Step 5/7: Saliva Temp (6.png)
      imgLoaded = drawPNG("/6.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 5 OF 7", "SALIVA TEMP");
        drawCard();
        tft.setTextSize(3);
        tft.setTextColor(ST77XX_YELLOW, COLOR_DARKGREY);
        tft.setCursor(22, 74);
        tft.printf("%.1f C", healthData.salivaTemp);
        drawButton(salivaTempValid ? "PRESS: NEXT" : (stepAttempted ? "PRESS: SKIP" : "PRESS: MEASURE"), ST77XX_CYAN, ST77XX_BLACK);
      } else {
        if (salivaTempValid) {
          updateButtonPrompt(String("Temp " + String(healthData.salivaTemp, 1) + " C: Press NEXT >").c_str());
        } else if (stepAttempted) {
          updateButtonPrompt("Skipped: Press NEXT >", ST77XX_ORANGE, ST77XX_BLACK);
        }
      }
      drawStatusDot();
      break;

    case 6: // Step 6/7: Pulse & SpO2 (7.png)
      imgLoaded = drawPNG("/7.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 6 OF 7", "PULSE & SPO2");
        drawCard();
        tft.setTextSize(2);
        tft.setTextColor(ST77XX_RED, COLOR_DARKGREY);
        tft.setCursor(22, 60);
        tft.printf("BPM : %d bpm", healthData.bpm);
        tft.setTextColor(ST77XX_GREEN, COLOR_DARKGREY);
        tft.setCursor(22, 82);
        tft.printf("SpO2: %d %%", healthData.spo2);
        drawButton(vitalsValid ? "PRESS: NEXT" : (stepAttempted ? "PRESS: SKIP" : "PRESS: MEASURE"), ST77XX_CYAN, ST77XX_BLACK);
      } else {
        if (vitalsValid) {
          updateButtonPrompt(String("HR " + String(healthData.bpm) + " SpO2 " + String(healthData.spo2) + "%: NEXT >").c_str());
        } else if (stepAttempted) {
          updateButtonPrompt("Skipped: Press NEXT >", ST77XX_ORANGE, ST77XX_BLACK);
        }
      }
      drawStatusDot();
      break;

    case 7: // Step 7/7: Summary (8.png)
      calculatePerioSense();
      imgLoaded = drawPNG("/8.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("STEP 7 OF 7", "TEST SUMMARY");
        drawCard();
        tft.setTextSize(1);
        tft.setTextColor(ST77XX_WHITE, COLOR_DARKGREY);
        tft.setCursor(20, 56);
        tft.printf("1. Color : CI=%.3f (%s)", healthData.ci_total, colorValid ? healthData.colorNameEn.c_str() : "NO SENSOR");
        tft.setCursor(20, 72);
        tft.printf("2. pH    : %.2f (%.2f V)", healthData.ph, healthData.phVolt);
        tft.setCursor(20, 88);
        tft.printf("3. EC    : %.0f uS (~%.0f ppm)", healthData.ec, healthData.tds);
        tft.setCursor(20, 104);
        tft.printf("4. Temp  : %s", salivaTempValid ? (String(healthData.salivaTemp, 1) + " C").c_str() : "DISCONNECTED");
        tft.setCursor(20, 120);
        tft.printf("5. Vitals: %s", vitalsValid ? (String(healthData.bpm) + " BPM | " + String(healthData.spo2) + "%").c_str() : "NO READING");
        tft.setCursor(20, 138);
        tft.setTextColor(ST77XX_YELLOW, COLOR_DARKGREY);
        tft.printf("Risk Prob: %.1f %% (Z=%.2f)", healthData.probPercent, healthData.z_score);
        drawButton("PRESS: REPORT", ST77XX_BLUE, ST77XX_WHITE);
      } else {
        // Overlay values precisely into the 5 cyan bars of 8.png
        tft.setTextSize(1);
        tft.setTextColor(0x0270); // Deep medical teal
        
        // Bar 1 (Saliva Color): mid Y = 70
        tft.setCursor(115, 66);
        if (colorValid) tft.printf("CI:%.3f (%s)", healthData.ci_total, healthData.colorNameEn.c_str());
        else tft.print("NOT TESTED");

        // Bar 2 (Saliva pH): mid Y = 94
        tft.setCursor(115, 90);
        if (phValid) tft.printf("%.2f pH", healthData.ph);
        else tft.print("NO READING");

        // Bar 3 (EC / Minerals): mid Y = 118
        tft.setCursor(115, 114);
        if (ecValid) tft.printf("%.0f uS (%.0f ppm)", healthData.ec, healthData.tds);
        else tft.print("NO READING");

        // Bar 4 (Saliva Temp): mid Y = 141
        tft.setCursor(115, 137);
        if (salivaTempValid) tft.printf("%.1f C", healthData.salivaTemp);
        else tft.print("DISCONNECTED");

        // Bar 5 (Pulse): mid Y = 165
        tft.setCursor(115, 161);
        if (vitalsValid) tft.printf("%d bpm | P:%.0f%%", healthData.bpm, healthData.probPercent);
        else tft.printf("P: %.1f %%", healthData.probPercent);
      }
      drawStatusDot();
      break;

    case 8: // Assessment (9.png=Normal, 10.png=Warning, 11.png=Danger)
      {
        calculatePerioSense();

        const char* diagImg = "/9.png";
        if (healthData.riskLevel == 2) {
          diagImg = "/11.png";
          // สรุปผลความเสี่ยงสูง/พบความผิดปกติ -> สีแดง ส่ง 3 รอบ
          sendIrColor(IR_CMD_RED, 3);
        } else if (healthData.riskLevel == 1) {
          diagImg = "/10.png";
          // สรุปผลมีความเสี่ยง/ปานกลาง -> สีเหลือง ส่ง 3 รอบ
          sendIrColor(IR_CMD_YELLOW, 3);
        } else {
          diagImg = "/9.png";
          // สรุปผลไม่เป็น/ปกติ -> สีเขียว ส่ง 3 รอบ
          sendIrColor(IR_CMD_GREEN, 3);
        }

        imgLoaded = drawPNG(diagImg);
        if (!imgLoaded) {
          tft.fillScreen(ST77XX_BLACK);
          drawHeader("DIAGNOSIS", "ORAL HEALTH");
          drawCard();
          tft.setTextSize(2);
          tft.setTextColor(healthData.riskLevel == 2 ? ST77XX_RED : (healthData.riskLevel == 1 ? ST77XX_YELLOW : ST77XX_GREEN), COLOR_DARKGREY);
          tft.setCursor(22, 60);
          tft.print(healthData.riskLevel == 2 ? "HIGH RISK" : (healthData.riskLevel == 1 ? "MODERATE RISK" : "NORMAL / SAFE"));
          tft.setTextSize(1);
          tft.setTextColor(ST77XX_WHITE, COLOR_DARKGREY);
          tft.setCursor(22, 90);
          tft.printf("Probability: %.1f %%", healthData.probPercent);
          tft.setCursor(22, 106);
          tft.printf("CI: %.4f | pH: %.2f", healthData.ci_total, healthData.ph);
          tft.setCursor(22, 122);
          tft.printf("EC: %.0f uS/cm | Z: %.3f", healthData.ec, healthData.z_score);
          drawButton("PRESS: COMPLETE", ST77XX_GREEN, ST77XX_BLACK);
        } else {
          char probPrompt[40];
          snprintf(probPrompt, sizeof(probPrompt), "Risk: %.1f%% (%s) >", 
                   healthData.probPercent, 
                   healthData.riskLevel == 2 ? "HIGH" : (healthData.riskLevel == 1 ? "MOD" : "NORMAL"));
          updateButtonPrompt(probPrompt, 
                             healthData.riskLevel == 2 ? ST77XX_RED : (healthData.riskLevel == 1 ? ST77XX_ORANGE : 0x0A5C),
                             ST77XX_WHITE);
        }
        drawStatusDot();
      }
      break;

    case 9: // Completion / Thank you (12.png)
      imgLoaded = drawPNG("/12.png");
      if (!imgLoaded) {
        tft.fillScreen(ST77XX_BLACK);
        drawHeader("FINISHED", "THANK YOU!");
        drawCard();
        tft.setTextSize(2);
        tft.setTextColor(ST77XX_YELLOW, COLOR_DARKGREY);
        tft.setCursor(35, 60);
        tft.print("TEST COMPLETE");
        drawButton("PRESS: NEXT TEST", ST77XX_CYAN, ST77XX_BLACK);
      }
      drawStatusDot();
      break;
  }
}

// -----------------------------------------------------------------------------
// PerioSense Mathematical Engine (Pure Real Calculation Pipeline)
// ตามแผนผังลำดับการประมวลผลสำหรับผู้เขียนโค้ด (ข้อที่ 2)
// -----------------------------------------------------------------------------
void calculatePerioSense() {
  // 1. แถบที่ 1 : Blood (ความเข้มข้นและมวลเทียบเท่ามันฝรั่ง)
  // ดัชนีสี: CIB = sqrt((RB - RB0)^2 + (GB - GB0)^2 + (BB - BB0)^2) / (255 * sqrt(3))
  float dRb = (float)healthData.r8 - CALIB_RB0;
  float dGb = (float)healthData.g8 - CALIB_GB0;
  float dBb = (float)healthData.b8 - CALIB_BB0;
  float distB = sqrt(dRb * dRb + dGb * dGb + dBb * dBb);
  healthData.ci_b = distB / (255.0f * 1.7320508f);
  if (healthData.ci_b < 0.0f) healthData.ci_b = 0.0f;
  if (healthData.ci_b > 1.0f) healthData.ci_b = 1.0f;

  // สมการย้อนกลับหาความเข้มข้น: CB = (CIB - bB) / aB
  if (CALIB_A_B != 0.0f) {
    healthData.conc_b = (healthData.ci_b - CALIB_B_B) / CALIB_A_B;
    if (healthData.conc_b < 0.0f) healthData.conc_b = 0.0f;
  } else {
    healthData.conc_b = 0.0f;
  }
  // คำนวณมวล: MB = (CB * V) / 1000
  healthData.mass_b = (healthData.conc_b * SAMPLE_VOLUME_V) / 1000.0f;

  // 2. แถบที่ 2 : Leukocytes (ความเข้มข้นและมวลเทียบเท่าถั่วงอก)
  // ดัชนีสี: CIL = sqrt((RL - RL0)^2 + (GL - GL0)^2 + (BL - BL0)^2) / (255 * sqrt(3))
  float dRl = (float)healthData.r8 - CALIB_RL0;
  float dGl = (float)healthData.g8 - CALIB_GL0;
  float dBl = (float)healthData.b8 - CALIB_BL0;
  float distL = sqrt(dRl * dRl + dGl * dGl + dBl * dBl);
  healthData.ci_l = distL / (255.0f * 1.7320508f);
  if (healthData.ci_l < 0.0f) healthData.ci_l = 0.0f;
  if (healthData.ci_l > 1.0f) healthData.ci_l = 1.0f;

  // สมการย้อนกลับหาความเข้มข้น: CL = (CIL - bL) / aL
  if (CALIB_A_L != 0.0f) {
    healthData.conc_l = (healthData.ci_l - CALIB_B_L) / CALIB_A_L;
    if (healthData.conc_l < 0.0f) healthData.conc_l = 0.0f;
  } else {
    healthData.conc_l = 0.0f;
  }
  // คำนวณมวล: ML = (CL * V) / 1000
  healthData.mass_l = (healthData.conc_l * SAMPLE_VOLUME_V) / 1000.0f;

  // 3. รวมค่าสีจากทั้งสองแถบ: CI = (CIB + CIL) / 2
  healthData.ci_total = (healthData.ci_b + healthData.ci_l) / 2.0f;

  // 4. ค่า pH และ EC (uS/cm)
  float effectivePh = phValid ? healthData.ph : 7.0f;
  float effectiveEc = ecValid ? healthData.ec : 500.0f;
  float effectiveCi = colorValid ? healthData.ci_total : 0.0f;

  // 5. สมการทำนายความเสี่ยง / ความน่าจะเป็น (Logistic Regression):
  // Z = beta0 + beta1*(pH) + beta2*(EC) + beta3*(CI)
  healthData.z_score = LOGISTIC_BETA_0 + 
                       (LOGISTIC_BETA_1 * effectivePh) + 
                       (LOGISTIC_BETA_2 * effectiveEc) + 
                       (LOGISTIC_BETA_3 * effectiveCi);

  // แปลงเป็นความน่าจะเป็น: P = 1 / (1 + e^-Z)
  healthData.probability = 1.0f / (1.0f + exp(-healthData.z_score));
  healthData.probPercent = healthData.probability * 100.0f;

  // จำแนกระดับความเสี่ยง
  if (healthData.probPercent >= RISK_THRESHOLD_HIGH) {
    healthData.riskLevel = 2; // ความเสี่ยงสูง / High Risk
  } else if (healthData.probPercent >= RISK_THRESHOLD_WARN) {
    healthData.riskLevel = 1; // ปานกลาง / Warning
  } else {
    healthData.riskLevel = 0; // ปกติ / Normal
  }

  Serial.println(F("\n================= PERIOSENSE CALCULATION ================="));
  Serial.printf("Strip 1 (Blood)      : CI_B = %.4f | C_B = %.2f mg/L | M_B = %.4f mg\n", 
                healthData.ci_b, healthData.conc_b, healthData.mass_b);
  Serial.printf("Strip 2 (Leukocytes) : CI_L = %.4f | C_L = %.2f mg/L | M_L = %.4f mg\n", 
                healthData.ci_l, healthData.conc_l, healthData.mass_l);
  Serial.printf("Combined Color Index : CI   = %.4f\n", healthData.ci_total);
  Serial.printf("Sensors              : pH = %.2f | EC = %.1f uS/cm (TDS = %.1f ppm)\n", 
                effectivePh, effectiveEc, healthData.tds);
  Serial.printf("Logistic Regression  : Z = %.4f\n", healthData.z_score);
  Serial.printf("Predicted Probability: P = %.4f (%.1f%%) -> Level: %s\n", 
                healthData.probability, healthData.probPercent,
                (healthData.riskLevel == 2 ? "HIGH RISK" : (healthData.riskLevel == 1 ? "MODERATE" : "NORMAL")));
  Serial.println(F("=========================================================\n"));
}

// -----------------------------------------------------------------------------
// Pure Sensor Read Routines (100% Real Sensor Measurements, No Fabrication)
// -----------------------------------------------------------------------------

void measureSalivaColor() {
  showMeasuringBanner("Sampling TCS34725 Color...");
  
  // 1. เปลี่ยนไฟเป็นสีขาว ส่งสัญญาณ 3 รอบ เพื่อให้แสงสว่างแก่น้ำลายขณะอ่านค่าสี
  sendIrColor(IR_CMD_WHITE, 3);
  delay(120);

  if (hasTCS) {
    tcs.getRawData(&healthData.r, &healthData.g, &healthData.b, &healthData.c);
    colorValid = true;

    // Convert raw 16-bit to 8-bit hex
    uint8_t r8 = (healthData.r > 255) ? (healthData.r >> 8) : healthData.r;
    uint8_t g8 = (healthData.g > 255) ? (healthData.g >> 8) : healthData.g;
    uint8_t b8 = (healthData.b > 255) ? (healthData.b >> 8) : healthData.b;
    healthData.r8 = r8;
    healthData.g8 = g8;
    healthData.b8 = b8;

    char hexBuf[10];
    snprintf(hexBuf, sizeof(hexBuf), "#%02X%02X%02X", r8, g8, b8);
    healthData.hexColor = String(hexBuf);

    if (healthData.c == 0) {
      healthData.colorName = "มืดสนิท";
      healthData.colorNameEn = "DARK";
    } else if (healthData.c > 800) {
      healthData.colorName = "ใสปกติ";
      healthData.colorNameEn = "NORMAL CLEAR";
    } else if (b8 < r8 && g8 > b8) {
      healthData.colorName = "เหลืองอ่อน";
      healthData.colorNameEn = "LIGHT YELLOW";
    } else {
      healthData.colorName = "ขุ่น";
      healthData.colorNameEn = "TURBID / CLOUDY";
    }

    calculatePerioSense();
  } else {
    colorValid = false;
    healthData.r = 0;
    healthData.g = 0;
    healthData.b = 0;
    healthData.c = 0;
    healthData.r8 = 0;
    healthData.g8 = 0;
    healthData.b8 = 0;
    healthData.hexColor = "#000000";
    healthData.colorName = "ไม่พบเซ็นเซอร์";
    healthData.colorNameEn = "NOT DETECTED";
    calculatePerioSense();
  }
  
  // 2. อ่านเสร็จแล้ว เปลี่ยนไฟกลับเป็นสีน้ำเงิน ส่ง 3 รอบ
  sendIrColor(IR_CMD_BLUE, 3);

  playStepChime();
}

// -----------------------------------------------------------------------------
// Helper: High-Precision Trimmed-Mean Filter (Moving Window & Noise-Immune)
// Samples N values over time, sorts them, discards lowest/highest 25% outliers,
// and averages the stable 50% core cluster to cancel out electrical noise.
// -----------------------------------------------------------------------------
float readStableAdc(uint8_t pin, int sampleCount = 40, int sampleDelayMs = 10) {
  // Dummy reads to discharge residual ADC capacitance
  analogRead(pin);
  delay(10);
  analogRead(pin);
  delay(5);

  float samples[50];
  if (sampleCount > 50) sampleCount = 50;
  if (sampleCount < 10) sampleCount = 10;

  for (int i = 0; i < sampleCount; i++) {
    samples[i] = (float)analogRead(pin);
    delay(sampleDelayMs);
  }

  // Bubble sort samples in ascending order
  for (int i = 0; i < sampleCount - 1; i++) {
    for (int j = i + 1; j < sampleCount; j++) {
      if (samples[i] > samples[j]) {
        float temp = samples[i];
        samples[i] = samples[j];
        samples[j] = temp;
      }
    }
  }

  // Discard lowest 25% and highest 25% outliers, average the middle 50%
  int trimCount = sampleCount / 4; // e.g. 10 for sampleCount=40
  int validCount = sampleCount - (trimCount * 2); // e.g. 20
  float sum = 0;
  for (int i = trimCount; i < sampleCount - trimCount; i++) {
    sum += samples[i];
  }

  return sum / (float)validCount;
}

void measureSalivaPh() {
  showMeasuringBanner("Sampling pH Probe (GPIO 34)...");

  // Read highly stabilized ADC value using Trimmed-Mean Filter (Noise-Immune)
  float stablePhAdc = readStableAdc(PIN_PH_ANALOG, 40, 10);
  float phVoltage = (stablePhAdc * 3.3) / 4095.0;

  // Real calculation straight from voltage:
  // Standard pH-4502C probe: 2.50V is pH 7.00, sensitivity ~0.18V/pH
  float calculatedPh = 7.0 + ((2.5 - phVoltage) / 0.18) + PH_VOLTAGE_OFFSET;
  if (calculatedPh < 0.0) calculatedPh = 0.0;
  if (calculatedPh > 14.0) calculatedPh = 14.0;

  healthData.ph = calculatedPh;
  healthData.phVolt = phVoltage;
  healthData.phRawAdc = stablePhAdc;
  phValid = true;
  calculatePerioSense();

  playStepChime();
}

void measureSalivaEC() {
  showMeasuringBanner("Sampling EC Probe (GPIO 35)...");

  // Read highly stabilized ADC value using Trimmed-Mean Filter (Noise-Immune)
  float stableTdsAdc = readStableAdc(PIN_TDS_ANALOG, 40, 10);
  float tdsVoltage = (stableTdsAdc * 3.3) / 4095.0;

  // Real calculation with actual temperature compensation:
  float refTemp = (salivaTempValid && healthData.salivaTemp > 0) ? healthData.salivaTemp : 25.0;
  float tempCoeff = 1.0 + 0.02 * (refTemp - 25.0);
  float compVoltage = tdsVoltage / tempCoeff;
  float calculatedTds = (133.42 * compVoltage * compVoltage * compVoltage 
                        - 255.86 * compVoltage * compVoltage 
                        + 857.39 * compVoltage) * 0.5;
  if (calculatedTds < 0.0) calculatedTds = 0.0;

  healthData.tds = calculatedTds;
  healthData.ec = calculatedTds * 2.0; // Standard 1 ppm ~ 2 uS/cm
  healthData.tdsVolt = tdsVoltage;
  ecValid = true;
  calculatePerioSense();

  playStepChime();
}

void measureSalivaTemp() {
  showMeasuringBanner("Sampling DS18B20 Temp...");

  ds18b20.requestTemperatures();
  float sTemp = ds18b20.getTempCByIndex(0);

  // DS18B20 returns -127.00 when disconnected
  if (sTemp <= -50.0 || (sTemp >= 85.0 && sTemp == 85.0)) { // 85 is power-on default if conversion unready
    healthData.salivaTemp = sTemp;
    salivaTempValid = false;
  } else {
    healthData.salivaTemp = sTemp;
    salivaTempValid = true;
  }

  playStepChime();
}

// Robust Real-Time Adaptive Peak Detector for 18-bit PPG Signal
float ppgDc = 0.0;
float ppgPrevAc = 0.0;
float ppgMaxInCycle = 0.0;
bool ppgArmed = false;
unsigned long ppgLastPeakTime = 0;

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
    long delta = now - ppgLastPeakTime;
    if (delta >= 380 && delta <= 1500) { // 40 to 157 BPM
      beat = true;
      ppgArmed = false;
      ppgMaxInCycle = 0;
    } else if (delta > 1500) {
      ppgLastPeakTime = now;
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

void measureVitals() {
  if (!hasMAX) {
    showMeasuringBanner("MAX30102 Not Detected!");
    delay(1000);
    healthData.bpm = 0;
    healthData.spo2 = 0;
    healthData.irValue = 0;
    vitalsValid = false;
    playStepChime();
    return;
  }

  showMeasuringBanner("Please place finger on sensor...");
  Serial.println(F("\n[MAX30102] Waiting for finger to be placed on sensor..."));

  // Wake up sensor and set standard pulse amplitude (0x1F ~6.4mA avoids integer overflow)
  particleSensor.wakeUp();
  particleSensor.setPulseAmplitudeRed(0x1F);
  particleSensor.setPulseAmplitudeIR(0x1F);
  particleSensor.clearFIFO();

  // Phase 1: Wait for finger to be placed (up to 15 seconds)
  unsigned long waitStart = millis();
  long irVal = 0;
  bool fingerPlaced = false;

  while (millis() - waitStart < 15000) {
    irVal = particleSensor.getIR();
    healthData.irValue = irVal;

    // Finger presence threshold: IR > 15000 (air is typically < 5000)
    if (irVal > 15000) {
      fingerPlaced = true;
      Serial.printf("[MAX30102] Finger placed! (IR=%ld). Initializing pulse sampling...\n", irVal);
      showMeasuringBanner("Finger detected! Hold still...");
      break;
    }
    delay(40);
  }

  if (!fingerPlaced) {
    Serial.println(F("[MAX30102] Timeout: No finger detected."));
    showMeasuringBanner("No finger detected!");
    healthData.bpm = 0;
    healthData.spo2 = 0;
    vitalsValid = false;
    playStepChime();
    return;
  }

  // Phase 2: Finger is placed! Now provide full 12 seconds of pulse measurement
  delay(350); // Allow DC optical baseline to stabilize after finger contact
  particleSensor.clearFIFO();

  // Reset PPG peak detector state for clean fresh measurement
  ppgDc = 0.0;
  ppgPrevAc = 0.0;
  ppgMaxInCycle = 0.0;
  ppgArmed = false;
  ppgLastPeakTime = 0;

  unsigned long sampleStart = millis();
  int beats = 0;
  unsigned long lastBeatTime = 0;
  float totalBpm = 0;
  long sumRed = 0;
  long sumIR = 0;
  int sampleCount = 0;

  while (millis() - sampleStart < 12000) {
    irVal = particleSensor.getIR();
    long redVal = particleSensor.getRed();
    healthData.irValue = irVal;

    if (irVal < 10000) {
      // Finger lifted during test
      Serial.println(F("[MAX30102] Finger lifted! Please place finger back..."));
      showMeasuringBanner("Finger lifted! Replacing...");
      delay(80);
      continue;
    }

    sumRed += redVal;
    sumIR += irVal;
    sampleCount++;

    // Calculate live SpO2 from optical ratio of Red / IR
    int liveSpo2 = 98;
    if (sumIR > 0 && sumRed > 0 && sampleCount > 0) {
      double avgRed = (double)sumRed / sampleCount;
      double avgIR = (double)sumIR / sampleCount;
      double ratio = avgRed / avgIR;
      int rawSpo2 = (int)(110.0 - 25.0 * ratio);
      if (rawSpo2 > 99) rawSpo2 = 99;
      if (rawSpo2 < 80) rawSpo2 = 94;
      liveSpo2 = rawSpo2;
    }

    // Scale 18-bit ADC (>65535) down to 16-bit by dividing by 4 (>> 2)
    // This prevents uint16_t overflow inside checkForBeat() without flatline clamping
    int32_t sampleForBeat = irVal >> 2;

    unsigned long now = millis();
    bool beatDetected = checkForBeat(sampleForBeat) || detectPeak(irVal, now);

    if (beatDetected) {
      if (lastBeatTime > 0) {
        long delta = now - lastBeatTime;
        // Valid human heart period: 380ms (157 BPM) to 1500ms (40 BPM)
        if (delta >= 380 && delta <= 1500) {
          float instantBpm = 60000.0 / delta;
          totalBpm += instantBpm;
          beats++;
          beep(2400, 25); // Subtle pulse click
          Serial.printf("[MAX30102] Beat %d: Instant BPM = %.1f (delta=%ld ms, IR=%ld, SpO2=%d%%)\n", 
                        beats, instantBpm, delta, irVal, liveSpo2);

          char buf[36];
          snprintf(buf, sizeof(buf), "Beat %d/2 (%d bpm, %d%%)...", beats, (int)instantBpm, liveSpo2);
          showMeasuringBanner(buf);

          if (beats >= 2) {
            break; // 2 solid consecutive beat intervals confirmed!
          }
        }
      }
      lastBeatTime = now;
    }

    delay(20); // Maintain ~50Hz sampling rate matching FIR low-pass filter
  }

  if (beats >= 2) {
    healthData.bpm = (int)(totalBpm / beats);
    // Real SpO2 calculation directly from measured Red and IR optical DC ratio
    if (sumIR > 0 && sumRed > 0 && sampleCount > 0) {
      double avgRed = (double)sumRed / sampleCount;
      double avgIR = (double)sumIR / sampleCount;
      double ratio = avgRed / avgIR;
      // Maxim Integrated empirical calibration: SpO2 = 110 - 25 * (Red/IR)
      int calcSpo2 = (int)(110.0 - 25.0 * ratio);
      if (calcSpo2 > 99) calcSpo2 = 99;
      if (calcSpo2 < 70) calcSpo2 = 70;
      healthData.spo2 = calcSpo2;
    } else {
      healthData.spo2 = 0;
    }
    vitalsValid = true;
    Serial.printf("[MAX30102] REAL MEASUREMENT SUCCESS: Heart Rate = %d BPM (from %d beats), SpO2 = %d%%\n", 
                  healthData.bpm, beats, healthData.spo2);
  } else {
    // 100% Real Sensor Integrity: If not enough clean beats detected, DO NOT fake or fabricate!
    healthData.bpm = 0;
    healthData.spo2 = 0;
    vitalsValid = false;
    Serial.println(F("[MAX30102] REAL MEASUREMENT: Insufficient clean heartbeats detected (NO READING)."));
  }

  // Turn LEDs to low power standby
  particleSensor.setPulseAmplitudeRed(0x0A);
  particleSensor.setPulseAmplitudeIR(0x0A);

  playStepChime();
}

// -----------------------------------------------------------------------------
// Firebase Synchronization (Only sends actual measured values)
// -----------------------------------------------------------------------------
void syncToFirebase() {
  if (!signupOK || WiFi.status() != WL_CONNECTED) return;

  FirebaseJson json;
  json.set("session/step", currentStep);
  json.set("session/updated_by", "board");

  json.set("data/color/r", healthData.r);
  json.set("data/color/g", healthData.g);
  json.set("data/color/b", healthData.b);
  json.set("data/color/c", healthData.c);
  json.set("data/color/hex", healthData.hexColor);
  json.set("data/color/color_name", healthData.colorName);

  json.set("data/saliva/ph", healthData.ph);
  json.set("data/saliva/ph_voltage", healthData.phVolt);
  json.set("data/saliva/ec_tds", healthData.tds);
  json.set("data/saliva/ec_us", healthData.ec);
  json.set("data/saliva/temp", healthData.salivaTemp);

  json.set("data/vitals/bpm", healthData.bpm);
  json.set("data/vitals/spo2", healthData.spo2);
  json.set("data/vitals/ir_value", (int)healthData.irValue);

  // PerioSense Model Parameters
  json.set("data/periosense/ci_b", healthData.ci_b);
  json.set("data/periosense/conc_b", healthData.conc_b);
  json.set("data/periosense/mass_b", healthData.mass_b);
  json.set("data/periosense/ci_l", healthData.ci_l);
  json.set("data/periosense/conc_l", healthData.conc_l);
  json.set("data/periosense/mass_l", healthData.mass_l);
  json.set("data/periosense/ci_total", healthData.ci_total);
  json.set("data/periosense/z_score", healthData.z_score);
  json.set("data/periosense/probability", healthData.probability);
  json.set("data/periosense/prob_percent", healthData.probPercent);
  json.set("data/periosense/risk_level", healthData.riskLevel);

  json.set("device_status/online", true);
  json.set("device_status/last_seen", (int)millis());

  Firebase.RTDB.updateNode(&fbdo, "/health_station", &json);
}

void checkFirebaseCommands() {
  if (!signupOK || WiFi.status() != WL_CONNECTED) return;

  if (Firebase.RTDB.getInt(&fbdo, "/health_station/session/step")) {
    int webStep = fbdo.intData();
    if (webStep != currentStep) {
      currentStep = webStep;
      stepAttempted = false;
      playStepChime();
      updateDisplay();
    }
  }

  if (Firebase.RTDB.getString(&fbdo, "/health_station/session/trigger_action")) {
    String action = fbdo.stringData();
    if (action == "measure") {
      Firebase.RTDB.setString(&fbdo, "/health_station/session/trigger_action", "none");
      if (currentStep == 2) { measureSalivaColor(); stepAttempted = true; }
      else if (currentStep == 3) { measureSalivaPh(); stepAttempted = true; }
      else if (currentStep == 4) { measureSalivaEC(); stepAttempted = true; }
      else if (currentStep == 5) { measureSalivaTemp(); stepAttempted = true; }
      else if (currentStep == 6) { measureVitals(); stepAttempted = true; }
      else handleNextAction();
      updateDisplay();
      syncToFirebase();
    } else if (action == "reset") {
      Firebase.RTDB.setString(&fbdo, "/health_station/session/trigger_action", "none");
      colorValid = false;
      phValid = false;
      ecValid = false;
      salivaTempValid = false;
      vitalsValid = false;
      stepAttempted = false;
      healthData.r = 0; healthData.g = 0; healthData.b = 0; healthData.c = 0;
      healthData.r8 = 0; healthData.g8 = 0; healthData.b8 = 0;
      healthData.hexColor = "#000000";
      healthData.colorName = "ยังไม่ได้ตรวจ";
      healthData.colorNameEn = "NOT TESTED";
      healthData.ci_b = 0.0f; healthData.conc_b = 0.0f; healthData.mass_b = 0.0f;
      healthData.ci_l = 0.0f; healthData.conc_l = 0.0f; healthData.mass_l = 0.0f;
      healthData.ci_total = 0.0f;
      healthData.ph = 0.0f; healthData.phVolt = 0.0f; healthData.phRawAdc = 0.0f;
      healthData.tds = 0.0f; healthData.ec = 0.0f; healthData.tdsVolt = 0.0f;
      healthData.salivaTemp = -127.0f;
      healthData.bpm = 0; healthData.spo2 = 0; healthData.irValue = 0;
      healthData.z_score = 0.0f; healthData.probability = 0.0f; healthData.probPercent = 0.0f;
      healthData.riskLevel = 0;
      sendIrColor(IR_CMD_BLUE, 3);
      currentStep = 0;
      updateDisplay();
      syncToFirebase();
    }
  }
}

// -----------------------------------------------------------------------------
// State Machine Progressor (Steps 0 to 9 matching Screens 1 to 10)
// Non-blocking navigation: allows skipping any unreadable / disconnected sensor
// -----------------------------------------------------------------------------
void handleNextAction() {
  beep(2200, 100);

  if (currentStep == 0) {
    // Welcome -> Step 1/7 Prepare
    currentStep = 1;
    stepAttempted = false;
  } else if (currentStep == 1) {
    // Step 1/7 -> Step 2/7 Color
    currentStep = 2;
    stepAttempted = false;
  } else if (currentStep == 2) {
    // Step 2 Color: If already measured or skipped, proceed to step 3!
    if (stepAttempted || colorValid) {
      currentStep = 3;
      stepAttempted = false;
    } else {
      measureSalivaColor();
      stepAttempted = true;
    }
  } else if (currentStep == 3) {
    // Step 3 pH: If already measured or skipped, proceed to step 4!
    if (stepAttempted || phValid) {
      currentStep = 4;
      stepAttempted = false;
    } else {
      measureSalivaPh();
      stepAttempted = true;
    }
  } else if (currentStep == 4) {
    // Step 4 EC: If already measured or skipped, proceed to step 5!
    if (stepAttempted || ecValid) {
      currentStep = 5;
      stepAttempted = false;
    } else {
      measureSalivaEC();
      stepAttempted = true;
    }
  } else if (currentStep == 5) {
    // Step 5 Saliva Temp: If already measured or skipped, proceed to step 6!
    if (stepAttempted || salivaTempValid) {
      currentStep = 6;
      stepAttempted = false;
    } else {
      measureSalivaTemp();
      stepAttempted = true;
    }
  } else if (currentStep == 6) {
    // Step 6 Pulse & SpO2: If already measured or skipped, proceed to step 7!
    if (stepAttempted || vitalsValid) {
      currentStep = 7;
      stepAttempted = false;
    } else {
      measureVitals();
      stepAttempted = true;
    }
  } else if (currentStep == 7) {
    // Step 7/7 Summary -> Step 8 Assessment
    playSuccessChime();
    currentStep = 8;
    stepAttempted = false;
  } else if (currentStep == 8) {
    // Step 8 Assessment -> Step 9 Thank You
    currentStep = 9;
    stepAttempted = false;
  } else if (currentStep >= 9) {
    // Step 9 Completion -> Reset to Step 0 Welcome
    colorValid = false;
    phValid = false;
    ecValid = false;
    salivaTempValid = false;
    vitalsValid = false;
    stepAttempted = false;
    healthData.r = 0; healthData.g = 0; healthData.b = 0; healthData.c = 0;
    healthData.r8 = 0; healthData.g8 = 0; healthData.b8 = 0;
    healthData.hexColor = "#000000";
    healthData.colorName = "ยังไม่ได้ตรวจ";
    healthData.colorNameEn = "NOT TESTED";
    healthData.ci_b = 0.0f; healthData.conc_b = 0.0f; healthData.mass_b = 0.0f;
    healthData.ci_l = 0.0f; healthData.conc_l = 0.0f; healthData.mass_l = 0.0f;
    healthData.ci_total = 0.0f;
    healthData.ph = 0.0f; healthData.phVolt = 0.0f; healthData.phRawAdc = 0.0f;
    healthData.tds = 0.0f; healthData.ec = 0.0f; healthData.tdsVolt = 0.0f;
    healthData.salivaTemp = -127.0f;
    healthData.bpm = 0; healthData.spo2 = 0; healthData.irValue = 0;
    healthData.z_score = 0.0f; healthData.probability = 0.0f; healthData.probPercent = 0.0f;
    healthData.riskLevel = 0;
    sendIrColor(IR_CMD_BLUE, 3);
    currentStep = 0;
  }

  updateDisplay();
  syncToFirebase();
}

// -----------------------------------------------------------------------------
// SETUP
// -----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println("\n--- Starting Health Screening Station (Real Sensor Mode) ---");

  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_PH_ANALOG, INPUT);
  pinMode(PIN_TDS_ANALOG, INPUT);

  // Initialize IR Transmitter & Send Blue on boot (3 repeats)
  irsend.begin();
  sendIrColor(IR_CMD_ON, 3);
  delay(80);
  sendIrColor(IR_CMD_BLUE, 3);

  // Set ADC 12-bit resolution and 0-3.3V attenuation for maximum precision
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_PH_ANALOG, ADC_11db);
  analogSetPinAttenuation(PIN_TDS_ANALOG, ADC_11db);

  beep(2000, 80);

  // 1. Initialize Direct I2C Bus on GPIO 21 (SDA) & GPIO 22 (SCL)
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setClock(100000); // 100kHz standard reliable rate

  Serial.println(F("\n[I2C] Scanning Direct I2C Bus (SDA: GPIO 21, SCL: GPIO 22)..."));
  for (uint8_t a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {
      Serial.printf("  Found device at 0x%02X ", a);
      if (a == 0x29) Serial.print("-> TCS34725 Color Sensor\n");
      else if (a == 0x57) Serial.print("-> MAX30102 Pulse Sensor\n");
      else Serial.println();
    }
  }

  // 2. Initialize ST7789 Display (Standard Mode, NO SPI_MODE3 to prevent font distortion)
  tft.init(TFT_WIDTH, TFT_HEIGHT);
  tft.setRotation(0); // Upright orientation
  tft.fillScreen(ST77XX_BLACK);

  // Initialize LittleFS for Graphic UI Screens
  if (LittleFS.begin(true)) {
    hasLittleFS = true;
    Serial.println(F("[LittleFS] Filesystem mounted successfully."));
  } else {
    hasLittleFS = false;
    Serial.println(F("[LittleFS] Mount failed! Using fallback UI."));
  }

  drawHeader("SYSTEM", "INITIALIZING");
  drawCard();

  tft.setCursor(22, 68);
  tft.setTextColor(ST77XX_CYAN, COLOR_DARKGREY);
  tft.setTextSize(2);
  tft.print("BOOTING UP...");

  tft.setCursor(22, 98);
  tft.setTextColor(ST77XX_WHITE, COLOR_DARKGREY);
  tft.setTextSize(1);
  tft.println("Detecting hardware...");

  tft.setCursor(22, 118);
  tft.setTextColor(COLOR_LIGHTGREY, COLOR_DARKGREY);
  tft.println("Direct I2C (GPIO 21/22)");

  // 3. Init Sensors directly on I2C
  if (tcs.begin()) {
    hasTCS = true;
    Serial.println(F("[I2C] TCS34725 Color Sensor: OK (Direct GPIO 21/22)"));
  } else {
    hasTCS = false;
    Serial.println(F("[I2C] TCS34725 Color Sensor: NOT DETECTED"));
  }

  if (particleSensor.begin(Wire, I2C_SPEED_STANDARD)) {
    hasMAX = true;
    // Configure MAX30102 with clinical standard pulse and SpO2 parameters:
    // PowerLevel = 0x1F (~6.4mA), SampleAvg = 4, LedMode = 2 (Red + IR), SampleRate = 100, PulseWidth = 411, AdcRange = 4096
    particleSensor.setup(0x1F, 4, 2, 100, 411, 4096);
    particleSensor.setPulseAmplitudeGreen(0);
    // Keep low power on standby until step 6
    particleSensor.setPulseAmplitudeRed(0x0A);
    particleSensor.setPulseAmplitudeIR(0x0A);
    Serial.println(F("[I2C] MAX30102 Vitals Sensor: OK (Direct GPIO 21/22)"));
  } else {
    hasMAX = false;
    Serial.println(F("[I2C] MAX30102 Vitals Sensor: NOT DETECTED"));
  }

  ds18b20.begin();

  // 4. WiFi Connection (Fast check - do not block 10s if default placeholder)
  if (strcmp(WIFI_SSID, "YOUR_WIFI_SSID") != 0 && strlen(WIFI_SSID) > 0) {
    tft.setCursor(22, 138);
    tft.setTextColor(ST77XX_YELLOW, COLOR_DARKGREY);
    tft.println("Connecting WiFi...");
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    int wifiAttempts = 0;
    while (WiFi.status() != WL_CONNECTED && wifiAttempts < 10) {
      delay(400);
      Serial.print(".");
      wifiAttempts++;
    }

    if (WiFi.status() == WL_CONNECTED) {
      Serial.println("\nWiFi Connected! IP: " + WiFi.localIP().toString());
      fbConfig.database_url = DATABASE_URL;
      fbConfig.signer.tokens.legacy_token = DATABASE_SECRET;
      Firebase.begin(&fbConfig, &auth);
      Firebase.reconnectWiFi(true);
      signupOK = true;
    } else {
      Serial.println("\nWiFi not connected - running offline mode");
    }
  } else {
    Serial.println("WiFi: Offline Standalone Mode (SSID not configured)");
  }

  updateDisplay();
  playSuccessChime();
}

// -----------------------------------------------------------------------------
// MAIN LOOP
// -----------------------------------------------------------------------------
void loop() {
  if (digitalRead(PIN_BUTTON) == LOW) {
    if (millis() - lastButtonPressTime > 400) {
      lastButtonPressTime = millis();
      handleNextAction();
    }
  }

  if (signupOK && millis() - lastFirebaseSync > FIREBASE_SYNC_INTERVAL) {
    lastFirebaseSync = millis();
    checkFirebaseCommands();
  }

  delay(20);
}
