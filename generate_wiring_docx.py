# -*- coding: utf-8 -*-
import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    """Set background color of a table cell."""
    tcPr = cell._element.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Set inner padding for a table cell in twips."""
    tcPr = cell._element.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def set_table_borders(table, color="CCCCCC", sz="4", val="single"):
    """Set clean light borders for the entire table."""
    tblPr = table._element.xpath('w:tblPr')
    if tblPr:
        borders = parse_xml(
            f'<w:tblBorders {nsdecls("w")}>'
            f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'  <w:left w:val="none"/>'
            f'  <w:right w:val="none"/>'
            f'  <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
            f'  <w:insideV w:val="none"/>'
            f'</w:tblBorders>'
        )
        tblPr[0].append(borders)

def add_callout(doc, text, title="ข้อควรระวังสำคัญ / เทคนิคช่าง", alert_type="warning"):
    """Add a stylish callout box."""
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    
    if alert_type == "warning":
        bg_color = "FFFBEB"      # Amber light
        border_color = "F59E0B"  # Amber dark
        title_color = RGBColor(180, 83, 9)
    elif alert_type == "danger":
        bg_color = "FEF2F2"      # Red light
        border_color = "EF4444"  # Red dark
        title_color = RGBColor(185, 28, 28)
    else: # tip / info
        bg_color = "F0FDFA"      # Teal light
        border_color = "0D9488"  # Teal dark
        title_color = RGBColor(13, 148, 136)

    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)

    # Set left border thick, others none
    tcPr = cell._element.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'  <w:left w:val="single" w:sz="36" w:space="0" w:color="{border_color}"/>'
        f'  <w:top w:val="none"/>'
        f'  <w:right w:val="none"/>'
        f'  <w:bottom w:val="none"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    run_title = p.add_run(f"📌 {title}\n")
    run_title.bold = True
    run_title.font.size = Pt(10.5)
    run_title.font.color.rgb = title_color
    run_title.font.name = 'TH Sarabun New'

    run_body = p.add_run(text)
    run_body.font.size = Pt(10)
    run_body.font.color.rgb = RGBColor(55, 65, 81)
    run_body.font.name = 'TH Sarabun New'

    doc.add_paragraph() # spacing

def format_table_header(row, col_names, bg_color="0D9488"):
    for i, name in enumerate(col_names):
        cell = row.cells[i]
        set_cell_background(cell, bg_color)
        set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        run = p.add_run(name)
        run.bold = True
        run.font.size = Pt(10)
        run.font.color.rgb = RGBColor(255, 255, 255)
        run.font.name = 'TH Sarabun New'

def add_table_data_row(table, row_data, is_even=False):
    row = table.add_row()
    bg_color = "F8FAFC" if is_even else "FFFFFF"
    for i, text in enumerate(row_data):
        cell = row.cells[i]
        set_cell_background(cell, bg_color)
        set_cell_margins(cell, top=90, bottom=90, left=140, right=140)
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.15
        
        # Center align short columns (like pin numbers or types)
        if i in [0, 1, 3]:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            
        run = p.add_run(str(text))
        run.font.size = Pt(9.5)
        run.font.name = 'TH Sarabun New'
        run.font.color.rgb = RGBColor(30, 41, 59)
    return row

def build_docx(filename):
    doc = Document()

    # Set Margins (Normal: 1 inch / 2.54 cm all around)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)

    # Base Colors
    PRIMARY = RGBColor(13, 148, 136)   # Teal 600
    DARK = RGBColor(15, 23, 42)        # Slate 900
    MUTED = RGBColor(100, 116, 139)    # Slate 500

    # ==========================================
    # 1. DOCUMENT HEADER & TITLE
    # ==========================================
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(2)
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_badge = title_p.add_run("เอกสารคู่มือเชิงวิศวกรรมและการประกอบวงจร (Engineering Wiring Guide)\n")
    run_badge.font.size = Pt(10)
    run_badge.font.bold = True
    run_badge.font.color.rgb = PRIMARY
    run_badge.font.name = 'TH Sarabun New'

    run_title = title_p.add_run("คู่มือการเชื่อมต่อวงจรอย่างละเอียดสูงสุด\nเครื่องตรวจคัดกรองสุขภาพและวิเคราะห์น้ำลายอัตโนมัติ (SalivaCare)")
    run_title.font.size = Pt(20)
    run_title.font.bold = True
    run_title.font.color.rgb = DARK
    run_title.font.name = 'TH Sarabun New'

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_before = Pt(4)
    sub_p.paragraph_format.space_after = Pt(16)
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_sub = sub_p.add_run("โครงงานระบบตรวจคัดกรองสุขภาพช่องปากและสัญญาณชีพอัตโนมัติ เชื่อมต่อคลาวด์ Firebase เรียลไทม์\nไมโครคอนโทรลเลอร์: ESP32 38-Pin (CP2102) + Baseboard | แพลตฟอร์ม: PlatformIO / Arduino IDE")
    run_sub.font.size = Pt(11)
    run_sub.font.color.rgb = MUTED
    run_sub.font.name = 'TH Sarabun New'

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # ==========================================
    # 2. รายการอุปกรณ์ทั้งหมด (HARDWARE BOM)
    # ==========================================
    h1 = doc.add_heading("1. รายการอุปกรณ์ทั้งหมดในระบบ (Complete Bill of Materials - 16 รายการ)", level=1)
    h1.paragraph_format.space_before = Pt(10)
    h1.paragraph_format.space_after = Pt(6)
    for r in h1.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    bom_intro = doc.add_paragraph(
        "ระบบประกอบด้วยอุปกรณ์หลักทั้งหมด 16 รายการ โดยจัดสรรระดับแรงดันไฟและการเชื่อมต่อสัญญาณออกเป็นกลุ่มต่างๆ อย่างเป็นระเบียบ เพื่อความแม่นยำสูงสุดและลดสัญญาณรบกวน:"
    )
    bom_intro.paragraph_format.space_after = Pt(6)
    for r in bom_intro.runs:
        r.font.name = 'TH Sarabun New'
        r.font.size = Pt(11)

    table_bom = doc.add_table(rows=1, cols=5)
    table_bom.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_bom)
    format_table_header(table_bom.rows[0], ["ลำดับ", "ชื่ออุปกรณ์ (Component Name)", "รุ่น / สเปก", "แรงดันไฟใช้งาน", "การเชื่อมต่อไปยัง ESP32"])

    bom_data = [
        ("1", "บอร์ดไมโครคอนโทรลเลอร์หลัก", "ESP32 38-Pin (CP2102)", "5V (VIN) / 3.3V", "บอร์ดประมวลผลหลัก"),
        ("2", "บอร์ดฐานขยายขา (Shield)", "ESP32 Base board 38Pin", "5V / 3.3V / GND", "รองรับขา 38 พินของ ESP32"),
        ("3", "หัวรับไฟหลัก (DC Power Jack)", "DC Jack 12V (ตัวเมีย 5.5x2.1mm)", "12V DC Adapter", "ต่อเข้า IN+ ของ Mini560 ทั้งสองตัว"),
        ("4", "โมดูลลดแรงดัน Step-Down #1", "Mini560 (Buck Converter 5V/5A)", "IN: 12V / OUT: 5V", "จ่ายไฟ 5V ให้ ESP32, pH, TDS, Buzzer"),
        ("5", "โมดูลลดแรงดัน Step-Down #2", "Mini560 (Buck Converter 3.3V/5A)", "IN: 12V / OUT: 3.3V", "จ่ายไฟ 3.3V เลี้ยงเซ็นเซอร์และจอ LCD"),
        ("6", "โมดูลขยายสัญญาณ I2C", "TCA9548A 8-Channel I2C Mux", "3.3V", "I2C SDA (GPIO 21), SCL (GPIO 22)"),
        ("7", "จอแสดงผลสี IPS", "TFT LCD ST7789 1.54\" (240x240 Non-Touch)", "3.3V", "SPI: MOSI(23), SCLK(18), CS(5), DC(2), RST(4)"),
        ("8", "เซ็นเซอร์วัดสีและความใส", "TCS34725 RGB Color Sensor", "3.3V", "I2C ผ่าน TCA9548A ช่อง Channel 0"),
        ("9", "เซ็นเซอร์วัดอุณหภูมิไร้สัมผัส", "GY-906 MLX90614 (Medical Grade)", "3.3V", "I2C ผ่าน TCA9548A ช่อง Channel 1"),
        ("10", "เซ็นเซอร์วัดสัญญาณชีพ", "MAX30102 Pulse & SpO2 Sensor", "3.3V", "I2C ผ่าน TCA9548A ช่อง Channel 2"),
        ("11", "เซ็นเซอร์วัดกรด-ด่างน้ำลาย", "E-201-C pH Sensor + Signal Module", "5V", "Analog Po -> GPIO 34 (ADC1_CH6)"),
        ("12", "เซ็นเซอร์วัดสารละลาย/แร่ธาตุ", "Analog TDS / EC Sensor Module", "5V", "Analog Out -> GPIO 35 (ADC1_CH7)"),
        ("13", "บอร์ดต่อขยายโพรบอุณหภูมิ", "Baseboard DS18B20 + โพรบกันน้ำ", "3.3V", "OneWire Data -> GPIO 19 (มี R Pullup)"),
        ("14", "โมดูลเสียงสัญญาณเตือน", "Passive Buzzer Module (3-5V)", "5V / 3.3V", "PWM Signal -> GPIO 13"),
        ("15", "สวิตช์ควบคุมหลัก", "ปุ่มกด Push Button (Tactile Switch)", "3.3V (Logic)", "Signal -> GPIO 14 (Internal Pull-Up)"),
        ("16", "สายเชื่อมต่อวงจร", "สายจัมเปอร์ เมีย-เมีย 40Pin 20cm (2 แผง)", "-", "เชื่อมต่อขาอุปกรณ์เข้าหากัน"),
    ]

    for idx, row in enumerate(bom_data):
        add_table_data_row(table_bom, row, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================
    # 3. สถาปัตยกรรมระบบไฟ & COMMON GROUND
    # ==========================================
    h2 = doc.add_heading("2. แผนผังและสถาปัตยกรรมการจ่ายไฟ (Power Distribution & Common Ground)", level=1)
    h2.paragraph_format.space_before = Pt(12)
    h2.paragraph_format.space_after = Pt(6)
    for r in h2.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    doc.add_paragraph(
        "การออกแบบแหล่งจ่ายไฟเป็นหัวใจสำคัญสูงสุดของเครื่องตรวจสุขภาพนี้ เนื่องจากระบบมีทั้งเซ็นเซอร์แอนะล็อกที่มีความไวสูง (pH, TDS), "
        "เซ็นเซอร์วัดแสง (TCS34725, MAX30102), และจอ TFT ที่ดึงกระแสกระชาก การใช้โมดูล Mini560 แยกเป็น 2 รางแรงดัน (5V และ 3.3V) "
        "ช่วยตัดสัญญาณรบกวนข้ามระบบได้อย่างสมบูรณ์แบบ:"
    )

    power_points = [
        ("รางไฟหลัก 12V (Primary DC Input):", "รับไฟจากอะแดปเตอร์ 12V DC ต่อผ่านแจ็คตัวเมีย ขั้วบวกต่อขนานเข้า IN+ ของโมดูล Mini560 ทั้งสองตัว และขั้วลบต่อเข้า IN- ของ Mini560 ทั้งสองตัว"),
        ("รางไฟ 5V (กำลังขับ 5A จาก Mini560 ตัวที่ 1):", "จ่ายให้กับขา VIN ของ ESP32, ไฟเลี้ยงโมดูล pH (E-201-C), ไฟเลี้ยงโมดูล TDS/EC, และไฟเลี้ยงบัซเซอร์ (Buzzer)"),
        ("รางไฟ 3.3V (กำลังขับ 5A จาก Mini560 ตัวที่ 2):", "จ่ายให้กับเซ็นเซอร์ที่ใช้ลอจิก 3.3V โดยตรง เพื่อไม่ให้ดึงไฟจาก LDO ภายในบอร์ด ESP32 จนร้อน ได้แก่: TCA9548A, TCS34725, MLX90614, MAX30102, จอ ST7789 (VCC & BLK) และโพรบ DS18B20"),
        ("กราวด์ร่วม (Common Ground Rule):", "ขั้วลบ (GND) ของ Mini560 5V, Mini560 3.3V, ESP32, และเซ็นเซอร์ทุกตัว 'ต้องเชื่อมต่อถึงกันทั้งหมด 100%' เพื่อให้มีระดับอ้างอิงแรงดันเท่ากัน")
    ]

    for title, desc in power_points:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(2)
        r_t = p.add_run(title + " ")
        r_t.bold = True
        r_t.font.name = 'TH Sarabun New'
        r_t.font.size = Pt(11)
        r_d = p.add_run(desc)
        r_d.font.name = 'TH Sarabun New'
        r_d.font.size = Pt(11)

    add_callout(
        doc,
        "1. ห้ามนำไฟ 5V ไปต่อเข้าขา VCC ของเซ็นเซอร์กลุ่ม 3.3V (TCA9548A, TCS34725, MLX90614, MAX30102, จอ ST7789) โดยเด็ดขาด เพราะจะทำให้ไอซีเซ็นเซอร์ไหม้เสียหายทันที!\n"
        "2. ห้ามลืมต่อสาย Common Ground เด็ดขาด หากกราวด์ไม่ถึงกัน หน้าจอจะมืด เซ็นเซอร์ I2C จะหาไม่เจอ และค่าแอนะล็อกจะลอยแกว่งไปมา",
        title="กฎเหล็กด้านความปลอดภัยของแหล่งจ่ายไฟ (CRITICAL RULES)",
        alert_type="danger"
    )

    # ==========================================
    # 4. รายละเอียดการต่อขาแบบ PIN-TO-PIN ทุกอุปกรณ์
    # ==========================================
    h3 = doc.add_heading("3. คู่มือการต่อสายแบบละเอียดสูงสุด แยกตามอุปกรณ์ (Pin-to-Pin Manual)", level=1)
    h3.paragraph_format.space_before = Pt(14)
    h3.paragraph_format.space_after = Pt(6)
    for r in h3.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    # 4.1 แหล่งจ่ายไฟ Mini560
    doc.add_heading("3.1 การต่อสายแหล่งจ่ายไฟและโมดูลแปลงแรงดัน Mini560 (2 ตัว)", level=2)
    doc.add_paragraph(
        "เริ่มต้นเชื่อมต่อสายไฟจากหัวแจ็ค DC 12V เข้าสู่โมดูลลดแรงดัน Mini560 ทั้งสองตัวดังนี้:"
    )

    table_pwr = doc.add_table(rows=1, cols=5)
    table_pwr.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_pwr)
    format_table_header(table_pwr.rows[0], ["อุปกรณ์ต้นทาง", "ขาอุปกรณ์ต้นทาง", "ต่อเชื่อมไปยัง", "ขาอุปกรณ์ปลายทาง", "วัตถุประสงค์"])

    pwr_rows = [
        ("แจ็ค DC 12V (ตัวเมีย)", "ขั้วบวก (+) / ขากลาง", "Mini560 (5V ตัวที่ 1)", "IN +", "รับไฟ 12V เข้าวงจรแปลงไฟ 5V"),
        ("แจ็ค DC 12V (ตัวเมีย)", "ขั้วลบ (-) / ขานอก", "Mini560 (5V ตัวที่ 1)", "IN -", "ขั้วกราวด์ไฟเข้า 12V"),
        ("แจ็ค DC 12V (ตัวเมีย)", "ขั้วบวก (+) / ขากลาง", "Mini560 (3.3V ตัวที่ 2)", "IN +", "รับไฟ 12V เข้าวงจรแปลงไฟ 3.3V"),
        ("แจ็ค DC 12V (ตัวเมีย)", "ขั้วลบ (-) / ขานอก", "Mini560 (3.3V ตัวที่ 2)", "IN -", "ขั้วกราวด์ไฟเข้า 12V"),
        ("Mini560 (5V ตัวที่ 1)", "OUT + (5.0V)", "ESP32 Baseboard", "พิน VIN / 5V", "จ่ายไฟเลี้ยงหลักให้บอร์ด ESP32"),
        ("Mini560 (5V ตัวที่ 1)", "OUT + (5.0V)", "โมดูล pH + TDS + Buzzer", "VCC (5V)", "จ่ายไฟเลี้ยงให้โมดูลที่ต้องการ 5V"),
        ("Mini560 (5V ตัวที่ 1)", "OUT - (GND)", "ESP32 & อุปกรณ์ทั้งหมด", "GND (Common)", "รางกราวด์ร่วมระบบ 5V"),
        ("Mini560 (3.3V ตัวที่ 2)", "OUT + (3.3V)", "TCA9548A, จอ, เซ็นเซอร์ 3 ตัว", "VCC / VIN (3.3V)", "จ่ายไฟเลี้ยงสะอาด 3.3V แยกต่างหาก"),
        ("Mini560 (3.3V ตัวที่ 2)", "OUT - (GND)", "ESP32 & อุปกรณ์ทั้งหมด", "GND (Common)", "รางกราวด์ร่วมระบบ 3.3V เชื่อมต่อกับ 5V GND"),
    ]
    for idx, r in enumerate(pwr_rows):
        add_table_data_row(table_pwr, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # 4.2 หน้าจอ TFT LCD ST7789 1.54 นิ้ว
    doc.add_heading("3.2 หน้าจอ TFT LCD ST7789 1.54 นิ้ว (240x240 Non-Touch SPI)", level=2)
    doc.add_paragraph(
        "หน้าจอแสดงผลใช้การเชื่อมต่อแบบ High-Speed SPI (VSPI ของ ESP32) เพื่อให้การวาดกราฟิกและข้อความลื่นไหลที่สุด:"
    )

    table_tft = doc.add_table(rows=1, cols=5)
    table_tft.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_tft)
    format_table_header(table_tft.rows[0], ["ขาบนจอ ST7789", "ชื่อสัญญาณ", "ต่อเข้ากับพิน ESP32 / ไฟ", "ประเภทพิน", "คำอธิบายเชิงลึก"])

    tft_rows = [
        ("VCC", "Power 3.3V", "Mini560 3.3V (OUT+)", "Power", "ไฟเลี้ยงวงจรจอ (ห้ามต่อ 5V)"),
        ("GND", "Ground", "ESP32 GND (Common GND)", "Ground", "กราวด์ร่วมระบบ"),
        ("SCL / SCK", "SPI Clock", "ESP32 GPIO 18", "VSPI SCK", "สัญญาณนาฬิกาควบคุมการส่งข้อมูล SPI"),
        ("SDA / MOSI", "SPI Master Out", "ESP32 GPIO 23", "VSPI MOSI", "สายส่งข้อมูลภาพพิกเซลไปยังหน้าจอ"),
        ("RES / RST", "Reset", "ESP32 GPIO 4", "Output", "สัญญาณรีเซ็ตหน้าจอเมื่อเริ่มต้นระบบ"),
        ("DC", "Data / Command", "ESP32 GPIO 2", "Output", "สลับโหมดคำสั่ง (Command) หรือข้อมูลพิกเซล (Data)"),
        ("CS", "Chip Select", "ESP32 GPIO 5", "Output", "สัญญาณเลือกชิปหน้าจอ (Active LOW)"),
        ("BLK", "Backlight Control", "Mini560 3.3V (OUT+)", "Power", "เปิดไฟแบ็คไลท์ให้หน้าจอสว่างตลอดเวลา"),
    ]
    for idx, r in enumerate(tft_rows):
        add_table_data_row(table_tft, r, is_even=(idx % 2 == 1))

    add_callout(
        doc,
        "ขา SDA ของจอ ST7789 ในที่นี้คือขา 'MOSI' ของระบบ SPI (ไม่ได้หมายถึง I2C SDA) และขา SCL คือ 'SCK' ของ SPI "
        "อย่าสับสนนำไปต่อเข้ากับขา I2C ของบอร์ด เพราะจะทำให้จอไม่ทำงานและระบบ I2C ชนกัน",
        title="เทคนิคสังเกตชื่อขาจอ ST7789",
        alert_type="info"
    )

    # 4.3 โมดูล TCA9548A และเซ็นเซอร์ I2C
    doc.add_heading("3.3 โมดูลขยายสัญญาณ I2C TCA9548A และเซ็นเซอร์ในเครือข่าย I2C (3 ตัว)", level=2)
    doc.add_paragraph(
        "โมดูล TCA9548A ทำหน้าที่เป็นสวิตช์เลือกช่องสัญญาณ I2C อัจฉริยะ (Multiplexer) ป้องกันปัญหาเซ็นเซอร์แอดเดรสชนกัน "
        "และช่วยให้การสตรีมข้อมูลความเร็วสูงของ MAX30102 ไม่ถูกหน่วงโดยเซ็นเซอร์ตัวอื่น:"
    )

    table_tca = doc.add_table(rows=1, cols=5)
    table_tca.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_tca)
    format_table_header(table_tca.rows[0], ["ขาบนโมดูล TCA9548A", "ชื่อสัญญาณ", "ต่อเข้ากับพิน ESP32 / ไฟ", "ประเภทพิน", "คำอธิบาย"])

    tca_rows = [
        ("VIN / VCC", "Power 3.3V", "Mini560 3.3V (OUT+)", "Power", "ไฟเลี้ยงโมดูล TCA9548A"),
        ("GND", "Ground", "Common GND", "Ground", "กราวด์ร่วมระบบ"),
        ("SDA", "Main I2C Data", "ESP32 GPIO 21", "I2C SDA", "สายข้อมูล I2C บัสหลักของ ESP32"),
        ("SCL", "Main I2C Clock", "ESP32 GPIO 22", "I2C SCL", "สายสัญญาณนาฬิกา I2C หลักของ ESP32"),
        ("RST", "Reset (ถ้ามี)", "ไม่ต้องต่อ (หรือต่อ 3.3V)", "Pull-up", "มีตัวต้านทาน Pull-up บนบอร์ดอยู่แล้ว"),
        ("A0, A1, A2", "Address Select", "ไม่ต้องต่อ (ปล่อยลอย)", "Address", "ค่าเริ่มต้นแอดเดรสของ TCA9548A คือ 0x70"),
    ]
    for idx, r in enumerate(tca_rows):
        add_table_data_row(table_tca, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(4)

    # ตารางการต่อเซ็นเซอร์เข้าแต่ละ Channel ของ TCA9548A
    doc.add_paragraph("ตารางการต่อเซ็นเซอร์แต่ละตัว เข้ากับพอร์ตแยก (Channels) ของ TCA9548A:")

    table_i2c_devs = doc.add_table(rows=1, cols=5)
    table_i2c_devs.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_i2c_devs)
    format_table_header(table_i2c_devs.rows[0], ["พอร์ต TCA9548A", "เซ็นเซอร์ปลายทาง", "ขาบนตัวเซ็นเซอร์", "ต่อเชื่อมไปยัง", "คำอธิบาย"])

    i2c_devs_rows = [
        # Channel 0
        ("Channel 0 (SD0)", "TCS34725 (วัดสี)", "SDA", "ขา SD0 ของ TCA9548A", "I2C Data ของเซ็นเซอร์สี"),
        ("Channel 0 (SC0)", "TCS34725 (วัดสี)", "SCL", "ขา SC0 ของ TCA9548A", "I2C Clock ของเซ็นเซอร์สี"),
        ("Power", "TCS34725 (วัดสี)", "VIN & GND", "3.3V & Common GND", "ไฟเลี้ยง 3.3V และกราวด์ร่วม"),
        ("LED Control", "TCS34725 (วัดสี)", "LED", "ต่อเข้า 3.3V (หรือปล่อยลอย)", "เปิดไฟ LED สีขาวส่องตัวอย่างน้ำลาย"),
        # Channel 1
        ("Channel 1 (SD1)", "MLX90614 (วัดไข้)", "SDA", "ขา SD1 ของ TCA9548A", "I2C Data ของเซ็นเซอร์วัดไข้"),
        ("Channel 1 (SC1)", "MLX90614 (วัดไข้)", "SCL", "ขา SC1 ของ TCA9548A", "I2C Clock ของเซ็นเซอร์วัดไข้"),
        ("Power", "MLX90614 (วัดไข้)", "VIN & GND", "3.3V & Common GND", "ไฟเลี้ยง 3.3V และกราวด์ร่วม"),
        # Channel 2
        ("Channel 2 (SD2)", "MAX30102 (ชีพจร/SpO2)", "SDA", "ขา SD2 ของ TCA9548A", "I2C Data ของเซ็นเซอร์ชีพจร"),
        ("Channel 2 (SC2)", "MAX30102 (ชีพจร/SpO2)", "SCL", "ขา SC2 ของ TCA9548A", "I2C Clock ของเซ็นเซอร์ชีพจร"),
        ("Power", "MAX30102 (ชีพจร/SpO2)", "VIN & GND", "3.3V & Common GND", "ไฟเลี้ยง 3.3V และกราวด์ร่วม"),
        ("INT", "MAX30102 (ชีพจร/SpO2)", "INT", "ไม่ต้องต่อ", "ไม่ได้ใช้งาน Interrupt Pin"),
    ]
    for idx, r in enumerate(i2c_devs_rows):
        add_table_data_row(table_i2c_devs, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # 4.4 เซ็นเซอร์แอนะล็อกและวันไวร์
    doc.add_heading("3.4 เซ็นเซอร์วัดเคมีน้ำลาย (pH, TDS/EC) และอุณหภูมิของเหลว (DS18B20)", level=2)
    doc.add_paragraph(
        "การตรวจวิเคราะห์ทางเคมีของน้ำลายประกอบด้วย 3 เซ็นเซอร์หลัก โดยมีการจัดสรรขาแอนะล็อกเข้ากับบล็อก ADC1 ของ ESP32 โดยเฉพาะ:"
    )

    table_chem = doc.add_table(rows=1, cols=5)
    table_chem.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_chem)
    format_table_header(table_chem.rows[0], ["เซ็นเซอร์", "ขาบนโมดูล", "ต่อเข้ากับพิน ESP32 / ไฟ", "ประเภทสัญญาณ", "คำอธิบาย"])

    chem_rows = [
        ("เซ็นเซอร์ pH (E-201-C)", "VCC", "Mini560 5V (OUT+)", "Power 5V", "โมดูล pH Op-Amp ต้องการไฟเลี้ยง 5V"),
        ("เซ็นเซอร์ pH (E-201-C)", "GND", "Common GND", "Ground", "กราวด์ร่วมระบบ"),
        ("เซ็นเซอร์ pH (E-201-C)", "Po (pH Analog Out)", "ESP32 GPIO 34", "ADC1_CH6", "แรงดันแอนะล็อก 0-3.3V แทนค่าความเป็นกรด-ด่าง"),
        ("เซ็นเซอร์ pH (E-201-C)", "Do (Digital Out)", "ไม่ต้องต่อ", "Digital", "ขาแจ้งเตือนระดับ ไม่ได้ใช้งาน"),
        ("เซ็นเซอร์ pH (E-201-C)", "To (Temp Out)", "ไม่ต้องต่อ", "Analog", "หัวโพรบแก้วไม่มีหัววัดอุณหภูมิในตัว"),
        ("เซ็นเซอร์ TDS / EC", "VCC", "Mini560 5V (OUT+)", "Power 5V", "ไฟเลี้ยงโมดูลออสซิลเลเตอร์วัดแร่ธาตุ"),
        ("เซ็นเซอร์ TDS / EC", "GND", "Common GND", "Ground", "กราวด์ร่วมระบบ"),
        ("เซ็นเซอร์ TDS / EC", "A / Analog Out", "ESP32 GPIO 35", "ADC1_CH7", "แรงดันแอนะล็อกแปลงค่าเป็น TDS (ppm) / EC"),
        ("บอร์ด Baseboard DS18B20", "VCC (+)", "Mini560 3.3V (OUT+)", "Power 3.3V", "ไฟเลี้ยงไอซีวันไวร์ DS18B20"),
        ("บอร์ด Baseboard DS18B20", "GND (-)", "Common GND", "Ground", "กราวด์ร่วมระบบ"),
        ("บอร์ด Baseboard DS18B20", "DAT / Signal (S)", "ESP32 GPIO 19", "OneWire", "สายข้อมูล 1-Wire (บอร์ดมี R 4.7k ดึง 3.3V แล้ว)"),
    ]
    for idx, r in enumerate(chem_rows):
        add_table_data_row(table_chem, r, is_even=(idx % 2 == 1))

    add_callout(
        doc,
        "บอร์ด ESP32 มีโมดูล ADC 2 ชุด คือ ADC1 (GPIO 32-39) และ ADC2 (GPIO 0, 2, 4, 12-15, 25-27)\n"
        "เมื่อบอร์ด ESP32 เปิดใช้งาน WiFi ขาในกลุ่ม ADC2 ทั้งหมดจะถูกปิดการทำงานโดยฮาร์ดแวร์ไร้สายทันที!\n"
        "ดังนั้น เซ็นเซอร์ pH (ต่อ GPIO 34) และเซ็นเซอร์ TDS (ต่อ GPIO 35) ต้องต่ออยู่บน ADC1 เท่านั้น จึงจะสามารถส่งข้อมูลขึ้น Firebase RTDB ไปพร้อมกับอ่านค่าได้ปกติ",
        title="ทำไมต้องต่อเซ็นเซอร์แอนะล็อกเข้าขา GPIO 34 และ GPIO 35 เท่านั้น?",
        alert_type="warning"
    )

    # 4.5 ปุ่มกดและบัซเซอร์
    doc.add_heading("3.5 ปุ่มกดสั่งการ (Push Button) และโมดูลส่งเสียงสัญญาณ (Passive Buzzer)", level=2)
    doc.add_paragraph(
        "อุปกรณ์ส่วนติดต่อผู้ใช้ทางกายภาพบนตัวเครื่อง (Physical Interface) เพื่อยืนยันขั้นตอนและส่งเสียงตอบรับ:"
    )

    table_io = doc.add_table(rows=1, cols=5)
    table_io.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_io)
    format_table_header(table_io.rows[0], ["อุปกรณ์", "ขาอุปกรณ์", "ต่อเข้ากับพิน ESP32 / ไฟ", "ประเภทสัญญาณ", "คำอธิบาย"])

    io_rows = [
        ("ปุ่มกด (Push Button)", "ขาที่ 1", "ESP32 GPIO 14", "Digital Input", "รับสัญญาณการกดปุ่ม (Active LOW)"),
        ("ปุ่มกด (Push Button)", "ขาที่ 2", "Common GND", "Ground", "เมื่อกดปุ่ม ขา 14 จะถูกลัดวงจรลงกราวด์"),
        ("โมดูล Passive Buzzer", "VCC (+)", "Mini560 5V หรือ 3.3V", "Power", "ไฟเลี้ยงวงจรขยายเสียงบัซเซอร์"),
        ("โมดูล Passive Buzzer", "GND (-)", "Common GND", "Ground", "กราวด์ร่วมระบบ"),
        ("โมดูล Passive Buzzer", "I/O / Signal (S)", "ESP32 GPIO 13", "PWM Output", "สร้างสัญญาณความถี่เพื่อส่งเสียงปี๊บต่างๆ"),
    ]
    for idx, r in enumerate(io_rows):
        add_table_data_row(table_io, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================
    # 5. MASTER PIN MAPPING TABLE
    # ==========================================
    h4 = doc.add_heading("4. ตารางสรุปพิน ESP32 38-Pin ทั้งหมดในระบบ (Master Pinout Summary)", level=1)
    h4.paragraph_format.space_before = Pt(14)
    h4.paragraph_format.space_after = Pt(6)
    for r in h4.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    doc.add_paragraph(
        "ตารางสรุปมุมมองจากฝั่งตัวบอร์ด ESP32 38-Pin ช่วยให้ช่างและผู้ประกอบวงจรสามารถไล่สายเช็คพินทีละขาได้อย่างรวดเร็วและไม่ผิดพลาด:"
    )

    table_master = doc.add_table(rows=1, cols=5)
    table_master.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_master)
    format_table_header(table_master.rows[0], ["พิน ESP32", "ฟังก์ชันในระบบ", "อุปกรณ์ที่ต่อเชื่อม", "ทิศทาง / ชนิดสัญญาณ", "สถานะในโค้ด"])

    master_rows = [
        ("VIN / 5V", "Power In", "Mini560 (5V ตัวที่ 1 OUT+)", "Power In (5V)", "รับไฟเลี้ยง 5V เลี้ยงบอร์ด"),
        ("GND", "Ground", "ราง Common GND", "Power Ground", "จุดเชื่อมกราวด์ร่วมทุกพอยต์"),
        ("3V3", "3.3V Out (LDO)", "ว่าง (สำรอง)", "Power Out", "ใช้ไฟ 3.3V จาก Mini560 แทนเพื่อความเสถียร"),
        ("GPIO 2", "TFT DC", "จอ ST7789 ขา DC", "Output (Digital)", "#define TFT_DC 2"),
        ("GPIO 4", "TFT Reset", "จอ ST7789 ขา RES / RST", "Output (Digital)", "#define TFT_RST 4"),
        ("GPIO 5", "TFT CS", "จอ ST7789 ขา CS", "Output (Digital)", "#define TFT_CS 5"),
        ("GPIO 13", "Buzzer PWM", "โมดูล Passive Buzzer ขา I/O", "Output (PWM)", "#define PIN_BUZZER 13"),
        ("GPIO 14", "Push Button", "ปุ่มกด Tactile Switch ขา 1", "Input (Pull-up)", "#define PIN_BUTTON 14"),
        ("GPIO 18", "TFT SPI SCK", "จอ ST7789 ขา SCL / SCK", "VSPI Clock", "#define TFT_SCLK 18"),
        ("GPIO 19", "DS18B20 1-Wire", "Baseboard DS18B20 ขา DAT", "Bidirectional", "#define PIN_DS18B20 19"),
        ("GPIO 21", "I2C SDA", "TCA9548A ขา SDA", "I2C Data Bus", "Wire.begin() [I2C หลัก]"),
        ("GPIO 22", "I2C SCL", "TCA9548A ขา SCL", "I2C Clock Bus", "Wire.begin() [I2C หลัก]"),
        ("GPIO 23", "TFT SPI MOSI", "จอ ST7789 ขา SDA / MOSI", "VSPI Data Out", "#define TFT_MOSI 23"),
        ("GPIO 34", "pH Analog In", "โมดูล pH (E-201-C) ขา Po", "Input (ADC1_CH6)", "#define PIN_PH_ANALOG 34"),
        ("GPIO 35", "TDS Analog In", "โมดูล TDS/EC ขา Analog Out", "Input (ADC1_CH7)", "#define PIN_TDS_ANALOG 35"),
    ]
    for idx, r in enumerate(master_rows):
        add_table_data_row(table_master, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================
    # 6. ลำดับขั้นตอนการประกอบและทดสอบ (ASSEMBLY SEQUENCE)
    # ==========================================
    h5 = doc.add_heading("5. ลำดับขั้นตอนการประกอบและตรวจเช็คความปลอดภัย (Step-by-Step Assembly)", level=1)
    h5.paragraph_format.space_before = Pt(14)
    h5.paragraph_format.space_after = Pt(6)
    for r in h5.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    steps = [
        ("ขั้นตอนที่ 1: ตรวจสอบและตั้งค่าโมดูล Mini560 ก่อนต่อโหลด", 
         "ก่อนต่อสายเข้ากับบอร์ด ESP32 หรือเซ็นเซอร์ ให้เสียบอะแดปเตอร์ 12V เข้ากับแจ็ค DC แล้วใช้มัลติมิเตอร์วัดแรงดันที่ขา OUT+ และ OUT- ของ Mini560 ทั้งสองตัว ต้องได้ค่า 5.0V ±0.1V และ 3.3V ±0.05V ตามลำดับ เพื่อความปลอดภัย 100%"),
        ("ขั้นตอนที่ 2: รวมสาย Common Ground",
         "ใช้สายจัมเปอร์เชื่อมขา GND ของ Mini560 ทั้ง 2 ตัว, ขา GND ของ Baseboard ESP32 และรางกราวด์รวมเข้าด้วยกัน ทดสอบด้วยโหมดวัดความต่อเนื่อง (Continuity Beep) ของมัลติมิเตอร์ว่ามีเสียงดังถึงกันทุกจุด"),
        ("ขั้นตอนที่ 3: ต่อสายจอแสดงผล TFT LCD ST7789",
         "ต่อสาย SPI ทั้ง 7 เส้น (VCC, GND, SCL, SDA, RES, DC, CS, BLK) ไปยังพิน ESP32 ตามตารางหัวข้อ 3.2 จากนั้นเปิดเครื่องทดสอบ โค้ดจะเริ่มต้นทำงานและวาดหน้าจอ Splash Screen โลโก้ SalivaCare"),
        ("ขั้นตอนที่ 4: ติดตั้งบัส I2C และโมดูล TCA9548A",
         "ต่อสาย SDA (GPIO 21) และ SCL (GPIO 22) เข้ากับ TCA9548A จากนั้นลากสายไปยัง Channel 0 (TCS34725), Channel 1 (MLX90614) และ Channel 2 (MAX30102) ตรวจสอบไฟ LED สีขาวของ TCS34725 และไฟ LED สีแดงของ MAX30102 ว่าติดสว่าง"),
        ("ขั้นตอนที่ 5: ต่อเซ็นเซอร์แอนะล็อกและวันไวร์",
         "ต่อสาย Po ของโมดูล pH เข้า GPIO 34, สาย Analog ของ TDS เข้า GPIO 35 และสายสัญญาณของ DS18B20 เข้า GPIO 19"),
        ("ขั้นตอนที่ 6: ต่อปุ่มกดและโมดูลเสียงบัซเซอร์",
         "ต่อสวิตช์ปุ่มกดเข้า GPIO 14 และบัซเซอร์เข้า GPIO 13 ทดลองกดปุ่มดูว่าบอร์ดตอบสนองและหน้าจอเปลี่ยนจากขั้นตอนที่ 1 ไปยังขั้นตอนถัดไปหรือไม่")
    ]

    for title, detail in steps:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(2)
        r_num = p.add_run(f"🔹 {title}\n")
        r_num.bold = True
        r_num.font.name = 'TH Sarabun New'
        r_num.font.size = Pt(11.5)
        r_num.font.color.rgb = RGBColor(15, 23, 42)
        r_det = p.add_run(detail)
        r_det.font.name = 'TH Sarabun New'
        r_det.font.size = Pt(10.5)
        r_det.font.color.rgb = RGBColor(71, 85, 105)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # ==========================================
    # 7. การแก้ไขปัญหา (TROUBLESHOOTING)
    # ==========================================
    h6 = doc.add_heading("6. การตรวจหาสาเหตุและแก้ไขปัญหาที่พบบ่อย (Troubleshooting & FAQs)", level=1)
    h6.paragraph_format.space_before = Pt(14)
    h6.paragraph_format.space_after = Pt(6)
    for r in h6.runs:
        r.font.name = 'TH Sarabun New'
        r.font.color.rgb = PRIMARY

    table_trouble = doc.add_table(rows=1, cols=3)
    table_trouble.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table_trouble)
    format_table_header(table_trouble.rows[0], ["อาการที่พบ", "สาเหตุที่เป็นไปได้มากที่สุด", "วิธีแก้ไขอย่างตรงจุด"])

    trouble_data = [
        ("หน้าจอ TFT ขาวโพลน หรือจอดำมืด", "1. ต่อสาย SDA/SCL สลับกัน\n2. ลืมต่อขา BLK เข้าไฟ 3.3V\n3. ไฟเลี้ยงไม่พอหรือกราวด์หลวม", "ตรวจสอบการสลับสาย MOSI (GPIO 23) กับ SCK (GPIO 18) และเช็คว่าขา BLK ต่อเข้า 3.3V หรือยัง"),
        ("I2C Scanner ไม่เจอเซ็นเซอร์ตัวใดเลย", "1. ขา SDA/SCL ของ TCA9548A หลวม\n2. ลืมเชื่อม Common Ground", "เช็คการต่อสาย SDA (GPIO 21) และ SCL (GPIO 22) และวัดไฟ 3.3V เลี้ยง TCA9548A"),
        ("ค่า pH หรือ TDS แกว่ง ไม่คงที่", "1. แหล่งจ่ายไฟมีริปเปิลสูง\n2. ลืมต่อกราวด์ร่วมของบอร์ดเซ็นเซอร์\n3. ไม่ได้ตัดแต่งคาลิเบรต", "ใช้ไฟ 5V นิ่งๆ จาก Mini560 และปรับตัวต้านทานปรับค่าได้ (Trimpot) บนโมดูล pH เพื่อเทียบกับน้ำยา Buffer pH 7.00"),
        ("บอร์ด ESP32 รีเซ็ตตัวเองวนซ้ำ (Brownout Detector)", "กระแสไฟชั่วขณะตอนเปิด WiFi หรือยิงเลเซอร์ตกฮวบ", "รางไฟ 5V ที่จ่ายเข้า VIN ของ ESP32 จ่ายกระแสไม่พอ ให้ต่อตัวเก็บประจุ 470uF - 1000uF คร่อมระหว่าง 5V กับ GND"),
        ("กดปุ่มแล้วหน้าจอไม่เปลี่ยนขั้นตอน", "ต่อสายปุ่มผิดขา หรือโค้ดไม่ได้เปิดโหมด PULLUP", "เช็คสายเข้าขา GPIO 14 และอีกข้างลง GND แน่นอน โดยในโค้ดใช้ pinMode(PIN_BUTTON, INPUT_PULLUP)"),
    ]
    for idx, r in enumerate(trouble_data):
        add_table_data_row(table_trouble, r, is_even=(idx % 2 == 1))

    doc.add_paragraph().paragraph_format.space_after = Pt(16)

    # Sign-off footer note
    foot = doc.add_paragraph()
    foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_foot = foot.add_run("--- สิ้นสุดเอกสารคู่มือการเชื่อมต่อวงจรอย่างละเอียดสูงสุด (SalivaCare Engineering Guide) ---")
    r_foot.font.name = 'TH Sarabun New'
    r_foot.font.size = Pt(10)
    r_foot.font.italic = True
    r_foot.font.color.rgb = MUTED

    doc.save(filename)
    print(f"Successfully generated: {filename}")

if __name__ == "__main__":
    output_path = r"d:\งานครูบาส\คู่มือการต่อวงจร_SalivaCare_ละเอียดสูงสุด.docx"
    build_docx(output_path)
