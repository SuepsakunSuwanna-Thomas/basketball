/*
 * ==============================================================================
 * Dedicated TCS34725 RGB Color Sensor Tester with ST7789 Display
 * ------------------------------------------------------------------------------
 * โปรแกรมทดสอบและแสดงผลค่าสีจากเซ็นเซอร์ TCS34725 แบบ Real-Time
 * - แสดงช่องสีจริง (Live Color Swatch) ตามที่เซ็นเซอร์ตรวจจับได้
 * - แสดงค่า RGB (0-255), Clear (C), และ Hex Code (#RRGGBB)
 * - คำนวณดัชนีสี PerioSense: CI_B (Blood), CI_L (Leukocytes), และ CI รวม
 * ==============================================================================
 */

#include <Arduino.h>
#include <Wire.h>
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
#include <Adafruit_TCS34725.h>
#include <math.h>

// --- ST7789 Pin Definitions ---
#define TFT_MOSI        23
#define TFT_SCLK        18
#define TFT_CS          5
#define TFT_DC          2
#define TFT_RST         4
#define TFT_WIDTH       240
#define TFT_HEIGHT      240

// --- I2C Pins ---
#define PIN_I2C_SDA     21
#define PIN_I2C_SCL     22

// --- Hardware Instances ---
Adafruit_ST7789 tft = Adafruit_ST7789(TFT_CS, TFT_DC, TFT_RST);
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);

// --- PerioSense Baseline Reference Values ---
#define CALIB_RB0       255.0f
#define CALIB_GB0       255.0f
#define CALIB_BB0       255.0f
#define CALIB_RL0       255.0f
#define CALIB_GL0       255.0f
#define CALIB_BL0       255.0f

bool sensorFound = false;
unsigned long lastUpdate = 0;

// Convert 8-bit RGB to 16-bit RGB565 color
uint16_t rgbTo565(uint8_t r, uint8_t g, uint8_t b) {
  return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3);
}

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println(F("\n=================================================="));
  Serial.println(F("   TCS34725 Color Sensor Real-Time Test Station   "));
  Serial.println(F("=================================================="));

  // 1. Initialize Display
  tft.init(TFT_WIDTH, TFT_HEIGHT);
  tft.setRotation(0);
  tft.fillScreen(ST77XX_BLACK);

  // Draw Header
  tft.fillRect(0, 0, 240, 36, 0x0A5C); // Medical deep teal
  tft.drawFastHLine(0, 35, 240, ST77XX_CYAN);
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_YELLOW, 0x0A5C);
  tft.setCursor(12, 6);
  tft.print("TEST MODULE");
  tft.setTextSize(2);
  tft.setTextColor(ST77XX_WHITE, 0x0A5C);
  tft.setCursor(12, 17);
  tft.print("TCS34725 COLOR");

  // 2. Initialize Direct I2C Bus
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setClock(100000);

  if (tcs.begin()) {
    sensorFound = true;
    Serial.println(F("[I2C] TCS34725 Color Sensor: OK (Direct GPIO 21/22)"));
    tft.fillCircle(224, 18, 5, ST77XX_GREEN);
    tft.drawCircle(224, 18, 5, ST77XX_WHITE);
  } else {
    sensorFound = false;
    Serial.println(F("[I2C] TCS34725 Color Sensor: NOT FOUND!"));
    tft.fillCircle(224, 18, 5, ST77XX_RED);
    tft.drawCircle(224, 18, 5, ST77XX_WHITE);
  }

  // Draw Static Cards
  // Card 1: Color Preview (Y = 44..104)
  tft.fillRoundRect(8, 42, 224, 64, 6, 0x18E3);
  tft.drawRoundRect(8, 42, 224, 64, 6, 0x4A69);
  tft.setTextSize(1);
  tft.setTextColor(0xC618, 0x18E3);
  tft.setCursor(16, 48);
  tft.print("DETECTED COLOR SWATCH");

  // Card 2: RGB Raw & Scaled (Y = 112..168)
  tft.fillRoundRect(8, 110, 224, 58, 6, 0x18E3);
  tft.drawRoundRect(8, 110, 224, 58, 6, 0x4A69);
  tft.setTextSize(1);
  tft.setTextColor(0xC618, 0x18E3);
  tft.setCursor(16, 116);
  tft.print("RGB 8-BIT & AMBIENT CLEAR");

  // Card 3: PerioSense Color Indices (Y = 174..234)
  tft.fillRoundRect(8, 172, 224, 62, 6, 0x18E3);
  tft.drawRoundRect(8, 172, 224, 62, 6, 0x4A69);
  tft.setTextSize(1);
  tft.setTextColor(ST77XX_CYAN, 0x18E3);
  tft.setCursor(16, 178);
  tft.print("PERIOSENSE COLOR INDICES");
}

void loop() {
  if (millis() - lastUpdate >= 120) { // Update display at ~8Hz
    lastUpdate = millis();

    if (!sensorFound) {
      tft.setCursor(20, 68);
      tft.setTextSize(2);
      tft.setTextColor(ST77XX_RED, 0x18E3);
      tft.print("NO SENSOR DETECTED");
      return;
    }

    uint16_t r, g, b, c;
    tcs.getRawData(&r, &g, &b, &c);

    // Convert raw to 8-bit
    uint8_t r8 = (r > 255) ? (r >> 8) : r;
    uint8_t g8 = (g > 255) ? (g >> 8) : g;
    uint8_t b8 = (b > 255) ? (b >> 8) : b;

    // PerioSense Color Indices:
    // Strip 1: Blood
    float dRb = (float)r8 - CALIB_RB0;
    float dGb = (float)g8 - CALIB_GB0;
    float dBb = (float)b8 - CALIB_BB0;
    float ci_b = sqrt(dRb * dRb + dGb * dGb + dBb * dBb) / (255.0f * 1.7320508f);
    if (ci_b < 0.0f) ci_b = 0.0f;
    if (ci_b > 1.0f) ci_b = 1.0f;

    // Strip 2: Leukocytes
    float dRl = (float)r8 - CALIB_RL0;
    float dGl = (float)g8 - CALIB_GL0;
    float dBl = (float)b8 - CALIB_BL0;
    float ci_l = sqrt(dRl * dRl + dGl * dGl + dBl * dBl) / (255.0f * 1.7320508f);
    if (ci_l < 0.0f) ci_l = 0.0f;
    if (ci_l > 1.0f) ci_l = 1.0f;

    // Combined CI
    float ci_total = (ci_b + ci_l) / 2.0f;

    // 16-bit color for live swatch box
    uint16_t swatchColor = rgbTo565(r8, g8, b8);

    // 1. Draw Live Swatch Box (X=16..80, Y=62..98)
    tft.fillRoundRect(16, 60, 64, 40, 4, swatchColor);
    tft.drawRoundRect(16, 60, 64, 40, 4, ST77XX_WHITE);

    // Color Hex & Name beside swatch
    char hexStr[12];
    snprintf(hexStr, sizeof(hexStr), "#%02X%02X%02X", r8, g8, b8);

    tft.setTextSize(2);
    tft.setTextColor(ST77XX_WHITE, 0x18E3);
    tft.setCursor(90, 62);
    tft.print(hexStr);

    tft.setTextSize(1);
    tft.setTextColor(ST77XX_YELLOW, 0x18E3);
    tft.setCursor(90, 84);
    if (c == 0) tft.print("DARK / COVERED    ");
    else if (c > 800) tft.print("BRIGHT / CLEAR    ");
    else if (b8 < r8 && g8 > b8) tft.print("YELLOWISH SHADE   ");
    else tft.print("MEASURING COLOR   ");

    // 2. Draw RGB Values
    tft.setTextSize(1);
    tft.setCursor(16, 134);
    tft.setTextColor(ST77XX_RED, 0x18E3);
    tft.printf("R:%3d ", r8);

    tft.setTextColor(ST77XX_GREEN, 0x18E3);
    tft.printf("G:%3d ", g8);

    tft.setTextColor(ST77XX_CYAN, 0x18E3);
    tft.printf("B:%3d ", b8);

    tft.setTextColor(ST77XX_WHITE, 0x18E3);
    tft.printf("CLR:%5d", c);

    tft.setCursor(16, 148);
    tft.setTextColor(0xC618, 0x18E3);
    tft.printf("Raw: R=%-5d G=%-5d B=%-5d", r, g, b);

    // 3. Draw PerioSense Color Indices
    tft.setCursor(16, 194);
    tft.setTextSize(1);
    tft.setTextColor(ST77XX_WHITE, 0x18E3);
    tft.printf("CI_B (Blood) : ");
    tft.setTextColor(ST77XX_ORANGE, 0x18E3);
    tft.printf("%.4f\n", ci_b);

    tft.setCursor(16, 206);
    tft.setTextColor(ST77XX_WHITE, 0x18E3);
    tft.printf("CI_L (Leuko) : ");
    tft.setTextColor(ST77XX_GREEN, 0x18E3);
    tft.printf("%.4f\n", ci_l);

    tft.setCursor(16, 218);
    tft.setTextColor(ST77XX_YELLOW, 0x18E3);
    tft.printf("CI   (Total) : ");
    tft.setTextColor(ST77XX_CYAN, 0x18E3);
    tft.printf("%.4f\n", ci_total);

    // Serial Stream for easy logging
    Serial.printf("RGB=[%3d, %3d, %3d] Clear=%5d | Hex=%s | CI_B=%.4f CI_L=%.4f CI=%.4f\n",
                  r8, g8, b8, c, hexStr, ci_b, ci_l, ci_total);
  }
}
