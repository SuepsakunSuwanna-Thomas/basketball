#pragma once

// ==========================================
// CONFIGURATION & PIN DEFINITIONS (PlatformIO)
// ==========================================

// WiFi Settings (กรอกชื่อและรหัสผ่าน WiFi 2.4GHz)
#define WIFI_SSID       "YOUR_WIFI_SSID"
#define WIFI_PASSWORD   "YOUR_WIFI_PASSWORD"

// Firebase Realtime Database Settings (URL และ Secret หรือ API Key)
#define DATABASE_URL    "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com"
#define DATABASE_SECRET "YOUR_DATABASE_SECRET_OR_WEB_API_KEY"

// --- I2C Direct Bus (ESP32 Standard Pins - ไม่ใช้ IC ขยายขา) ---
#define PIN_I2C_SDA     21  // ESP32 SDA (ต่อตรงกับ SDA ของ TCS34725 และ MAX30102)
#define PIN_I2C_SCL     22  // ESP32 SCL (ต่อตรงกับ SCL ของ TCS34725 และ MAX30102)

// --- IR Remote Transmitter (NEC 24-Key Controller) ---
// ขาต่อส่งสัญญาณ IR: แนะนำ GPIO 16 (หรือหากต่อไว้ที่ขา 4 ให้ปรับเป็น 4 ได้เลย)
#define PIN_IR_LED      16  

// รหัสคำสั่ง IR รีโมท 24 ปุ่ม (NEC Protocol)
#define IR_CMD_ON       0xF7C03F  // เปิดไฟ
#define IR_CMD_OFF      0xF740BF  // ปิดไฟ
#define IR_CMD_BLUE     0xF7609F  // สีน้ำเงิน (เปิดเครื่อง / สแตนด์บาย)
#define IR_CMD_WHITE    0xF7E01F  // สีขาว (ขณะอ่านค่าสีน้ำลาย)
#define IR_CMD_GREEN    0xF7A05F  // สีเขียว (ผลตรวจปกติ / ความเสี่ยงต่ำ)
#define IR_CMD_YELLOW   0xF728D7  // สีเหลือง (ผลตรวจมีความเสี่ยง / ปานกลาง)
#define IR_CMD_RED      0xF720DF  // สีแดง (ผลตรวจผิดปกติ / ความเสี่ยงสูง)

// --- ST7789 TFT Display (SPI) ---
#define TFT_MOSI        23  // ขา SDA ของจอ
#define TFT_SCLK        18  // ขา SCL ของจอ
#define TFT_CS          5   // ขา CS ของจอ
#define TFT_DC          2   // ขา DC / RS ของจอ
#define TFT_RST         4   // ขา RES / RST ของจอ
#define TFT_WIDTH       240
#define TFT_HEIGHT      240

// --- Analog Sensors (ADC1 only for WiFi compatibility) ---
#define PIN_PH_ANALOG   34  // pH sensor (E-201-C) Analog Out (Po)
#define PIN_TDS_ANALOG  35  // TDS / EC Analog Out

// --- OneWire & Digital Sensors ---
#define PIN_DS18B20     19  // Saliva temp probe (Waterproof DS18B20)
#define PIN_BUZZER      13  // Passive Buzzer module
#define PIN_BUTTON      14  // Push Button (Active LOW with internal PULLUP)

// Calibration Constants (ปรับแต่งค่าการคาริเบรตได้ที่นี่)
#define PH_VOLTAGE_OFFSET   0.00   // pH 7 calibration offset
#define TDS_VREF            3.3    // ADC Reference Voltage

// ==========================================
// PERIOSENSE FORMULA CALIBRATION PARAMETERS
// (สมการคำนวณตามแผนผังลำดับการประมวลผล PerioSense)
// ==========================================
#define SAMPLE_VOLUME_V     5.0f   // ปริมาตรตัวอย่าง V (มิลลิลิตร / mL)

// แถบที่ 1: Blood (ความเข้มข้นและมวลเทียบเท่ามันฝรั่ง)
// ค่าสีเริ่มต้น Blank (RB0, GB0, BB0)
#define CALIB_RB0           255.0f
#define CALIB_GB0           255.0f
#define CALIB_BB0           255.0f
// สัมประสิทธิ์สมการเส้นตรง CIB = aB * CB + bB -> CB = (CIB - bB) / aB
#define CALIB_A_B           0.0050f  // ค่าความชัน aB จากการทดลองตอนที่ 1
#define CALIB_B_B           0.0100f  // ค่าจุดตัดแกน bB จากการทดลองตอนที่ 1

// แถบที่ 2: Leukocytes (ความเข้มข้นและมวลเทียบเท่าถั่วงอก)
// ค่าสีเริ่มต้น Blank (RL0, GL0, BL0)
#define CALIB_RL0           255.0f
#define CALIB_GL0           255.0f
#define CALIB_BL0           255.0f
// สัมประสิทธิ์สมการเส้นตรง CIL = aL * CL + bL -> CL = (CIL - bL) / aL
#define CALIB_A_L           0.0045f  // ค่าความชัน aL จากการทดลองตอนที่ 1
#define CALIB_B_L           0.0120f  // ค่าจุดตัดแกน bL จากการทดลองตอนที่ 1

// สมการ Logistic Regression ทำนายความเสี่ยง / ความน่าจะเป็น:
// Z = beta0 + beta1*(pH) + beta2*(EC) + beta3*(CI)
#define LOGISTIC_BETA_0    -4.50f    // ค่า beta0 จากการทดลองตอนที่ 2
#define LOGISTIC_BETA_1     0.35f    // ค่า beta1 (สำหรับ pH)
#define LOGISTIC_BETA_2     0.0025f  // ค่า beta2 (สำหรับ EC ในหน่วย uS/cm)
#define LOGISTIC_BETA_3     3.20f    // ค่า beta3 (สำหรับ CI ดัชนีสีรวม)

// เกณฑ์ความน่าจะเป็นในการจำแนกความเสี่ยง (Probability Thresholds)
#define RISK_THRESHOLD_HIGH 70.0f    // >= 70% ความเสี่ยงสูง (High Risk / 11.png / IR Red)
#define RISK_THRESHOLD_WARN 40.0f    // 40% - 69% ปานกลาง (Moderate / 10.png / IR Yellow)
                                     // < 40% ปกติ (Normal / 9.png / IR Green)
