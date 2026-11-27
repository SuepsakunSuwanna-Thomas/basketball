# คู่มือการต่อวงจรและแผนผังพิน (Hardware Wiring & Pinout Guide)
## เครื่องตรวจวัดคัดกรองสุขภาพและวิเคราะห์น้ำลายอัตโนมัติ (Health & Saliva Screening Station)

---

### 1. แหล่งจ่ายไฟและการจัดการแรงดัน (Power Distribution)

* **แหล่งจ่ายไฟหลัก:** อะแดปเตอร์ 12V DC ต่อผ่าน **หัวแจ็ค DC Jack 12V (ตัวเมีย)**
* **โมดูลลดแรงดัน DC-DC ตัวที่ 1 (Mini560 5V/5A):**
  * **IN+ / IN-:** ต่อจากขั้วบวกและขั้วลบของแจ็ค 12V
  * **OUT+ (5V):** จ่ายไปยังพิน **VIN / 5V** ของบอร์ด ESP32, ไฟเลี้ยงโมดูล TDS/EC (5V), ไฟเลี้ยงโมดูล pH Sensor (5V), โมดูล Passive Buzzer (5V)
  * **OUT- (GND):** ต่อลง Ground ร่วม (Common GND)
* **โมดูลลดแรงดัน DC-DC ตัวที่ 2 (Mini560 3.3V/5A):**
  * **IN+ / IN-:** ต่อจากแจ็ค 12V
  * **OUT+ (3.3V):** จ่ายไปยังเซ็นเซอร์ความไวสูง 3.3V:
    * **TCA9548A (VCC)**
    * **TCS34725 (VIN/3.3V)**
    * **GY-906 MLX90614 (VIN 3.3V)**
    * **MAX30102 (VIN 3.3V)**
    * **ST7789 TFT Display (VCC & BLK 3.3V)**
    * **DS18B20 (VCC 3.3V)**
  * **OUT- (GND):** ต่อลง Ground ร่วม (Common GND)

> **คำเตือนสำคัญ:** ขากราวด์ (GND) ของ Mini560 ทั้งสองตัว, บอร์ด ESP32, และเซ็นเซอร์ทุกตัว **ต้องเชื่อมต่อเข้าด้วยกันเป็น Common Ground** ทั้งหมด

---

### 2. บัส I2C และโมดูลขยายสัญญาณ TCA9548A

เนื่องจากเซ็นเซอร์ I2C มีหลายตัว และบางตัวต้องการแบนด์วิดท์เฉพาะ จึงใช้ **TCA9548A** แยกช่องสัญญาณ:

| ESP32 Pin | TCA9548A Pin | รายละเอียด |
| :--- | :--- | :--- |
| **GPIO 21** | **SDA** | I2C Data หลัก |
| **GPIO 22** | **SCL** | I2C Clock หลัก |
| **3.3V (Mini560)** | **VIN / VCC** | ไฟเลี้ยงโมดูล I2C Mux |
| **GND** | **GND** | กราวด์ร่วม |

#### การต่อเซ็นเซอร์เข้าช่อง TCA9548A:
1. **ช่อง 0 (Channel SD0 / SC0) -> เซ็นเซอร์วัดสี TCS34725 RGB:**
   * `SD0` -> TCS34725 `SDA`
   * `SC0` -> TCS34725 `SCL`
   * `VIN` -> 3.3V, `GND` -> GND
   * `LED` -> ต่อ 3.3V เพื่อเปิดไฟ LED ส่องสีน้ำลาย (หรือต่อ GPIO เพื่อเปิด/ปิด)

2. **ช่อง 1 (Channel SD1 / SC1) -> เซ็นเซอร์วัดอุณหภูมิไร้สัมผัส GY-906 MLX90614:**
   * `SD1` -> MLX90614 `SDA`
   * `SC1` -> MLX90614 `SCL`
   * `VIN` -> 3.3V, `GND` -> GND

3. **ช่อง 2 (Channel SD2 / SC2) -> เซ็นเซอร์วัดอัตราการเต้นหัวใจ & SpO2 MAX30102:**
   * `SD2` -> MAX30102 `SDA`
   * `SC2` -> MAX30102 `SCL`
   * `VIN` -> 3.3V, `GND` -> GND

---

### 3. หน้าจอ TFT LCD ST7789 1.54 นิ้ว (240x240 Non-Touch SPI)

| ST7789 Pin | ESP32 Pin | คำอธิบาย |
| :--- | :--- | :--- |
| **VCC** | 3.3V | ไฟเลี้ยงจอ |
| **GND** | GND | กราวด์ |
| **SCL / SCK** | **GPIO 18** | SPI Clock (VSPI SCLK) |
| **SDA / MOSI** | **GPIO 23** | SPI Data Out (VSPI MOSI) |
| **RES / RST** | **GPIO 4** | Reset |
| **DC** | **GPIO 2** | Data / Command Selection |
| **CS** | **GPIO 5** | Chip Select |
| **BLK** | 3.3V | Backlight (เปิดไฟหน้าจอตลอด) |

---

### 4. เซ็นเซอร์เคมีน้ำลายและอุณหภูมิของเหลว

1. **เซ็นเซอร์วัดค่า pH (E-201-C + โมดูลแปลงสัญญาณ):**
   * `VCC` -> 5V (จาก Mini560 5V)
   * `GND` -> GND
   * `Po` (Analog pH Output) -> **GPIO 34** (ADC1_CH6 ของ ESP32 ซึ่งเสถียรเมื่อเปิด WiFi)

2. **เซ็นเซอร์วัดค่า TDS / Analog EC:**
   * `VCC` -> 5V (จาก Mini560 5V)
   * `GND` -> GND
   * `A / Analog Out` -> **GPIO 35** (ADC1_CH7 ของ ESP32)

3. **เซ็นเซอร์วัดอุณหภูมิกันน้ำ DS18B20 (Waterproof Probe):**
   * ผ่านบอร์ด Baseboard DS18B20 (มีตัวต้านทาน 4.7k Pull-up อยู่บนบอร์ดแล้ว)
   * `VCC` -> 3.3V
   * `GND` -> GND
   * `DAT / Signal` -> **GPIO 19**

---

### 5. ปุ่มกดและโมดูลเสียงบัซเซอร์ (Controls & Feedback)

1. **ปุ่มกด (Push Button):**
   * ขาข้างหนึ่ง -> **GPIO 14**
   * ขาอีกข้างหนึ่ง -> **GND**
   * (ใช้คำสั่ง `pinMode(PIN_BUTTON, INPUT_PULLUP)` ปลอดภัย ไม่ต้องใช้ตัวต้านทานภายนอก)

2. **โมดูล Passive Buzzer (3-5V):**
   * `VCC` -> 5V หรือ 3.3V
   * `GND` -> GND
   * `I/O / Signal` -> **GPIO 13**

---

### 6. ไลบรารี Arduino IDE ที่ต้องติดตั้ง (Library Manager)

1. **Adafruit GFX Library** (โดย Adafruit)
2. **Adafruit ST7735 and ST7789 Library** (โดย Adafruit)
3. **Adafruit TCS34725** (โดย Adafruit)
4. **Adafruit MLX90614 Library** (โดย Adafruit)
5. **SparkFun MAX3010x Pulse and Proximity Sensor Library** (โดย SparkFun)
6. **OneWire** (โดย Paul Stoffregen)
7. **DallasTemperature** (โดย Miles Burton)
8. **Firebase Arduino Client Library for ESP8266 and ESP32** (โดย Mobizt)
