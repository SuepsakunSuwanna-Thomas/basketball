#include <Arduino.h>
#include <SPI.h>
#include <FS.h>
#include <LittleFS.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>
#include <PNGdec.h>

// ----------------------------------------------------
// Pin Definitions (ตามวงจรที่ต่อไว้ในคู่มือ)
// ----------------------------------------------------
#define TFT_MOSI 23  // ขา SDA ของจอ
#define TFT_SCLK 18  // ขา SCL ของจอ
#define TFT_CS   5   // ขา CS ของจอ
#define TFT_DC   2   // ขา DC / RS ของจอ
#define TFT_RST  4   // ขา RES / RST ของจอ

#define TFT_WIDTH  240
#define TFT_HEIGHT 240

#define LED_BUILTIN 2 // ไฟ LED บนบอร์ด ESP32

// สร้างอ็อบเจกต์จอ ST7789
Adafruit_ST7789 tft = Adafruit_ST7789(TFT_CS, TFT_DC, TFT_RST);

PNG png;
File pngFile;

void * myOpen(const char *filename, int32_t *size) {
  pngFile = LittleFS.open(filename, "r");
  if (!pngFile) {
    Serial.printf("[LittleFS] ไม่พบไฟล์: %s\n", filename);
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

// Callback วาดภาพทีละแถวพิกเซล
int PNGDraw(PNGDRAW *pDraw) {
  uint16_t usPixels[240];
  // ถอดรหัสสี 16-bit RGB565 ตรงตามต้นฉบับ
  png.getLineAsRGB565(pDraw, usPixels, PNG_RGB565_LITTLE_ENDIAN, 0xffffffff);
  
  // ยิงพิกเซลตรงลงจอ ST7789
  tft.drawRGBBitmap(0, pDraw->y, usPixels, pDraw->iWidth, 1);
  return 1;
}

bool drawPNG(const char *filename) {
  int rc = png.open(filename, myOpen, myClose, myRead, mySeek, PNGDraw);
  if (rc == PNG_SUCCESS) {
    Serial.printf("[PNG] กำลังแสดงภาพ: %s (%dx%d)\n", filename, png.getWidth(), png.getHeight());
    rc = png.decode(NULL, 0);
    png.close();
    Serial.printf("[PNG] วาดรูปสำเร็จเรียบร้อย!\n");
    return true;
  } else {
    Serial.printf("[PNG] เกิดข้อผิดพลาดในการเปิดรูป (error: %d)\n", rc);
    return false;
  }
}

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  digitalWrite(LED_BUILTIN, HIGH);
  
  Serial.begin(115200);

  // 1. เริ่มต้นหน้าจอ ST7789 (240x240)
  tft.init(TFT_WIDTH, TFT_HEIGHT);
  tft.setRotation(0);
  tft.fillScreen(ST77XX_WHITE); // ตั้งพื้นหลังสีขาวสะอาดตา รอแสดงรูปภาพทันที

  // 2. เริ่มต้นระบบไฟล์ LittleFS
  if (!LittleFS.begin(true)) {
    Serial.println("[LittleFS] Mount Failed!");
    tft.fillScreen(ST77XX_RED);
    return;
  }

  // 3. วาดภาพ PNG ขึ้นจอทันที
  drawPNG("/image.png");
}

void loop() {
  // กระพริบไฟ LED สีฟ้าบนบอร์ดเพื่อแสดงว่าบอร์ดกำลังทำงานปกติ
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
