# ระบบเครื่องตรวจคัดกรองสุขภาพและวิเคราะห์น้ำลายอัจฉริยะ (Smart Health & Saliva Screening Station)

ระบบตรวจคัดกรองสุขภาพและวิเคราะห์น้ำลายอัตโนมัติ เชื่อมต่อคลาวด์สองทาง (Two-Way Real-time Sync) ระหว่าง **บอร์ด ESP32** และ **เว็บแอปพลิเคชัน React** ผ่าน **Firebase Realtime Database**

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
d:\งานครูบาส\
├── health_screening_web\        # เว็บแอปพลิเคชัน React + Tailwind CSS
│   ├── src\
│   │   ├── components\
│   │   │   ├── StepCards\       # หน้าจอแต่ละขั้นตอนตรวจวัด 0 - 5
│   │   │   │   ├── Step0_Welcome.jsx   # เตรียมตัวอย่างน้ำลาย
│   │   │   │   ├── Step1_Color.jsx     # ตรวจวัดสี (TCS34725 RGB)
│   │   │   │   ├── Step2_Saliva.jsx    # ตรวจ pH, EC/TDS, Temp
│   │   │   │   ├── Step3_BodyTemp.jsx  # ตรวจอุณหภูมิร่างกาย (MLX90614)
│   │   │   │   ├── Step4_Vitals.jsx    # ตรวจวัดหัวใจ & SpO2 (MAX30102)
│   │   │   │   └── Step5_Report.jsx    # สรุปผลการคัดกรองโรคเบื้องต้น
│   │   │   ├── Header.jsx       # แถบสถานะระบบและการเชื่อมต่อ
│   │   │   ├── StepGuide.jsx    # Stepper แสดงขั้นตอน 0 - 5
│   │   │   ├── SimulatorControls.jsx # แผงจำลองทดสอบบนเว็บ 100%
│   │   │   └── FirebaseModal.jsx     # หน้าต่างกรอกค่าเชื่อมต่อ Firebase
│   │   ├── firebase.js          # ฟังก์ชันเชื่อมต่อ Realtime Database
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
├── esp32_health_pio\           # โครงสร้างโปรเจกต์ PlatformIO (คอมไพล์ผ่าน 100% พร้อมแฟลช)
│   ├── platformio.ini           # การตั้งค่าบอร์ด esp32dev และดาวน์โหลดไลบรารีอัตโนมัติ
│   ├── include\
│   │   └── config.h             # ค่า WiFi, Firebase URL และ Pinout
│   └── src\
│       └── main.cpp             # ซอร์สโค้ดหลัก C++
│
├── esp32_health_device\         # โค้ดสำหรับ Arduino IDE (.ino)
│
└── README.md
```

---

## 🚀 1. วิธีเปิดทดลองเล่นบนหน้าเว็บทันที (Web Application)

คุณสามารถเปิดทดสอบระบบบนหน้าเว็บบนเบราว์เซอร์ได้ทันที **โดยเปิดโหมดจำลอง (Simulator Active)** ไว้เป็นค่าเริ่มต้น สามารถกดเปลี่ยนขั้นตอน กดจำลองปุ่มบอร์ด ESP32 และสุ่มค่าเคสตัวอย่างเพื่อดูผลการวิเคราะห์โรคได้ทันที 100%

### ขั้นตอนการรันเว็บ:
1. เปิด Terminal / PowerShell ที่โฟลเดอร์เว็บ:
   ```powershell
   cd d:\งานครูบาส\health_screening_web
   npm run dev
   ```
2. เปิดเบราว์เซอร์ไปที่:
   ```text
   http://localhost:5173
   ```

---

## 🔄 2. ขั้นตอนการตรวจวัดตามลำดับ (Step-by-Step Workflow)

ระบบออกแบบมาให้มีขั้นตอนการตรวจอย่างเป็นระเบียบ และสามารถกดปุ่มยืนยันจาก **หน้าเว็บ** หรือ **ปุ่มกดบนบอร์ด ESP32 (GPIO 14)** ก็ได้:

1. **ขั้นตอนที่ 0 (เตรียมตัวอย่าง):** บ้วนปากด้วยน้ำสะอาด รอ 1-2 นาที แล้วเก็บน้ำลายใส่หลอดตรวจ 3-5 มล. นำใส่เข้าตัวเครื่อง -> กดยืนยัน
2. **ขั้นตอนที่ 1 (วัดสีน้ำลาย TCS34725 RGB):** ปิดฝาเพื่อไม่ให้แสงรบกวน -> กดอ่านค่าสีน้ำลาย (ใสปกติ / เหลืองอ่อน / มีตะกอน)
3. **ขั้นตอนที่ 2 (วัดเคมีน้ำลาย pH, EC/TDS, Temp):** ตรวจสอบว่าโพรบ pH (E-201-C), โพรบ EC และโพรบ DS18B20 จุ่มมิดน้ำลาย -> กดอ่านค่า
4. **ขั้นตอนที่ 3 (วัดอุณหภูมิร่างกาย GY-906 MLX90614):** นำหน้าผาก/ขมับมาจ่อหน้าเซ็นเซอร์ระยะ 2-3 ซม. -> กดอ่านอุณหภูมิร่างกาย
5. **ขั้นตอนที่ 4 (วัดสัญญาณชีพ MAX30102):** วางปลายนิ้วแตะเบาๆ บนเซ็นเซอร์ MAX30102 อยู่นิ่งๆ -> กดอ่านอัตราการเต้นของหัวใจ (BPM) และออกซิเจนในเลือด (SpO2)
6. **ขั้นตอนที่ 5 (ประมวลผลและสรุปรายงานโรค):** ระบบประมวลผลคะแนนสุขภาพ และแสดงรายงานคัดกรองความเสี่ยงโรค พร้อมปุ่มพิมพ์รายงาน

---

## ⚡ 3. การเชื่อมต่อ Firebase Realtime Database สองทาง (Two-Way Sync)

โครงสร้างฐานข้อมูล Firebase ที่ระบบใช้งาน:
```json
{
  "health_station": {
    "device_status": {
      "online": true,
      "last_seen": 12345678
    },
    "session": {
      "step": 0,
      "trigger_action": "none",
      "updated_by": "web"
    },
    "data": {
      "color": { "r": 180, "g": 185, "b": 190, "hex": "#F0F4F8", "color_name": "ใสปกติ" },
      "saliva": { "ph": 7.15, "ec_tds": 340, "temp": 36.6 },
      "body_temp": { "object_c": 36.6, "ambient_c": 28.5 },
      "vitals": { "bpm": 74, "spo2": 98 }
    }
  }
}
```

* หากต้องการให้เว็บเชื่อมต่อกับ Firebase: ให้คลิกที่ไอคอนรูป **ฟันเฟือง (Settings)** ที่มุมบนขวาของเว็บ แล้วกรอก `databaseURL` และ `apiKey` จาก Firebase Console
* เมื่อบอร์ด ESP32 ต่อ WiFi สำเร็จ จะซิงค์ข้อมูลกับ Firebase อัตโนมัติทุก 1 วินาที

---

## ⚡ 4. วิธีอัปโหลดโค้ดด้วย PlatformIO (PlatformIO Build & Upload)

โปรเจกต์ PlatformIO ตั้งอยู่ที่โฟลเดอร์ [`esp32_health_pio/`](file:///d:/งานครูบาส/esp32_health_pio) โดยทำการคอมไพล์และจัดการไลบรารีทุกตัวอัตโนมัติเรียบร้อยแล้ว:

1. เสียบสาย USB ระหว่างคอมพิวเตอร์กับบอร์ด **ESP32 38Pin (CP2102)**
2. เปิดไฟล์ [`esp32_health_pio/include/config.h`](file:///d:/งานครูบาส/esp32_health_pio/include/config.h) แล้วแก้ไขชื่อ/รหัส WiFi และ Firebase URL
3. อัปโหลดโค้ดลงบอร์ดด้วยคำสั่ง:
   ```powershell
   cd d:\งานครูบาส\esp32_health_pio
   pio run -t upload
   ```
4. เปิดหน้าต่าง Serial Monitor เพื่อดูการทำงาน:
   ```powershell
   pio device monitor -b 115200
   ```
*(หรือหากเปิดใน VS Code สามารถกดไอคอนลูกศรขวา **PlatformIO: Upload** ที่แถบสถานะด้านล่างได้ทันที)*

---

## 🔌 5. แผนผังการต่อวงจรบอร์ด ESP32 (Hardware Wiring Summary)

ดูรายละเอียดเพิ่มเติมที่ [`esp32_health_device/WIRING_DIAGRAM.md`](file:///d:/งานครูบาส/esp32_health_device/WIRING_DIAGRAM.md)

* **แหล่งจ่ายไฟ:** อะแดปเตอร์ 12V -> ผ่าน Mini560 (5V/5A) เลี้ยงบอร์ด ESP32, โพรบ pH, EC และบัซเซอร์ | ผ่าน Mini560 (3.3V/5A) เลี้ยงจอ ST7789, TCA9548A, TCS34725, MLX90614, MAX30102, DS18B20 *(กราวด์ GND เชื่อมต่อกันทั้งหมด)*
* **I2C Multiplexer (TCA9548A):** SDA -> GPIO 21, SCL -> GPIO 22
  * SD0 / SC0 -> **TCS34725 RGB**
  * SD1 / SC1 -> **GY-906 MLX90614**
  * SD2 / SC2 -> **MAX30102 Heart Rate/SpO2**
* **ST7789 TFT 1.54" SPI:** SCL -> GPIO 18, SDA -> GPIO 23, RES -> GPIO 4, DC -> GPIO 2, CS -> GPIO 5
* **Analog Sensors:** pH Sensor -> GPIO 34, TDS/EC Sensor -> GPIO 35
* **OneWire:** DS18B20 Saliva Temp Probe -> GPIO 19
* **Button & Buzzer:** ปุ่มกด -> GPIO 14 (Active LOW), Passive Buzzer -> GPIO 13
