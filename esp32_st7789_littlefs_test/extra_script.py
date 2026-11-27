import os
import shutil

Import("env")

src_data = os.path.join(env.get("PROJECT_DIR"), "data")
dst_data = r"C:\.pio_data\esp32_st7789\data"

if os.path.exists(src_data):
    if os.path.exists(dst_data):
        shutil.rmtree(dst_data)
    os.makedirs(dst_data, exist_ok=True)
    
    # Copy all files, and ensure at least image.png exists from any png found
    found_png = None
    for f in os.listdir(src_data):
        s_file = os.path.join(src_data, f)
        if os.path.isfile(s_file):
            if f.lower().endswith(".png"):
                found_png = s_file
            # Only copy ASCII filenames directly to prevent mklittlefs unicode issues
            safe_name = "".join(c for c in f if ord(c) < 128 and c not in ' ?*:"<>|')
            if safe_name:
                shutil.copy2(s_file, os.path.join(dst_data, safe_name))
    
    # Always make sure image.png is populated with the target image
    if found_png:
        shutil.copy2(found_png, os.path.join(dst_data, "image.png"))
