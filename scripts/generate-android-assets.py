#!/usr/bin/env python3
"""
Generates all production Android mipmap launcher icons (legacy, round, adaptive foreground),
obsidian adaptive background color, notification status icon, and multi-density Splash Screens
for Abrag (com.abrag.app) directly from the luxury master artwork.
"""
import os
from PIL import Image, ImageDraw, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICON_SRC = os.path.join(ROOT, "assets", "icon-master.jpg")
SPLASH_SRC = os.path.join(ROOT, "assets", "splash-master.jpg")
RES_DIR = os.path.join(ROOT, "android", "app", "src", "main", "res")
PUBLIC_ICON = os.path.join(ROOT, "public", "images", "app-icon.png")

BG_COLOR = (6, 18, 36, 255)  # #061224 Midnight Royal Sapphire

def make_round(img: Image.Image) -> Image.Image:
    size = img.size
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size[0], size[1]), fill=255)
    out = Image.new("RGBA", size, (0, 0, 0, 0))
    out.paste(img.convert("RGBA"), (0, 0), mask)
    return out

def make_adaptive_foreground(icon: Image.Image, target_px: int) -> Image.Image:
    # Android adaptive icons place the focal emblem inside the inner 72% safe zone
    canvas = Image.new("RGBA", (target_px, target_px), BG_COLOR)
    inner = int(target_px * 0.72)
    resized = icon.convert("RGBA").resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (target_px - inner) // 2
    canvas.paste(resized, (offset, offset), resized)
    return canvas

def main():
    icon = Image.open(ICON_SRC).convert("RGBA")
    splash = Image.open(SPLASH_SRC).convert("RGBA")

    # 1. Public PWA 512x512 icon
    os.makedirs(os.path.dirname(PUBLIC_ICON), exist_ok=True)
    icon.resize((512, 512), Image.Resampling.LANCZOS).save(PUBLIC_ICON, "PNG", optimize=True)

    if not os.path.isdir(RES_DIR):
        print("Android res dir not created yet; saved public/images/app-icon.png only.")
        return

    # 2. Android Mipmap Densities
    densities = {
        "mipmap-mdpi": (48, 108),
        "mipmap-hdpi": (72, 162),
        "mipmap-xhdpi": (96, 216),
        "mipmap-xxhdpi": (144, 324),
        "mipmap-xxxhdpi": (192, 432),
    }

    for folder, (legacy_px, fg_px) in densities.items():
        dpath = os.path.join(RES_DIR, folder)
        os.makedirs(dpath, exist_ok=True)
        legacy = icon.resize((legacy_px, legacy_px), Image.Resampling.LANCZOS)
        legacy.save(os.path.join(dpath, "ic_launcher.png"), "PNG")
        make_round(legacy).save(os.path.join(dpath, "ic_launcher_round.png"), "PNG")
        make_adaptive_foreground(icon, fg_px).save(os.path.join(dpath, "ic_launcher_foreground.png"), "PNG")

    # 3. Royal Sapphire & Gold Adaptive Icon Background & Theme Colors
    values_dir = os.path.join(RES_DIR, "values")
    os.makedirs(values_dir, exist_ok=True)
    with open(os.path.join(values_dir, "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#061224</color>\n</resources>\n')
    with open(os.path.join(values_dir, "colors.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="colorPrimary">#061224</color>\n    <color name="colorPrimaryDark">#061224</color>\n    <color name="colorAccent">#D4AF6A</color>\n</resources>\n')
    with open(os.path.join(values_dir, "strings.xml"), "w", encoding="utf-8") as f:
        f.write("<?xml version='1.0' encoding='utf-8'?>\n<resources>\n    <string name=\"app_name\">أبراج| حظك اليوم توافق الابراج</string>\n    <string name=\"title_activity_main\">أبراج| حظك اليوم توافق الابراج</string>\n    <string name=\"package_name\">com.abrag.app</string>\n    <string name=\"custom_url_scheme\">com.abrag.app</string>\n</resources>\n")

    # 4. Splash Screen Drawables (Portrait + Landscape + Default)
    splash_targets = [
        ("drawable", (1080, 1920)),
        ("drawable-port-mdpi", (320, 480)),
        ("drawable-port-hdpi", (480, 800)),
        ("drawable-port-xhdpi", (720, 1280)),
        ("drawable-port-xxhdpi", (960, 1600)),
        ("drawable-port-xxxhdpi", (1280, 1920)),
        ("drawable-land-mdpi", (480, 320)),
        ("drawable-land-hdpi", (800, 480)),
        ("drawable-land-xhdpi", (1280, 720)),
        ("drawable-land-xxhdpi", (1600, 960)),
        ("drawable-land-xxxhdpi", (1920, 1280)),
    ]

    for folder, (w, h) in splash_targets:
        dpath = os.path.join(RES_DIR, folder)
        os.makedirs(dpath, exist_ok=True)
        if w >= h:
            canvas = Image.new("RGB", (w, h), (4, 11, 26))
            fit = ImageOps.contain(splash.convert("RGB"), (w, h), method=Image.Resampling.LANCZOS)
            canvas.paste(fit, ((w - fit.width) // 2, (h - fit.height) // 2))
            canvas.save(os.path.join(dpath, "splash.png"), "PNG")
        else:
            fitted = ImageOps.fit(splash.convert("RGB"), (w, h), method=Image.Resampling.LANCZOS)
            fitted.save(os.path.join(dpath, "splash.png"), "PNG")

    # 5. Monochrome Notification Icon (ic_stat_abrag.png) for Android status bar
    notif = Image.new("RGBA", (96, 96), (0, 0, 0, 0))
    ndraw = ImageDraw.Draw(notif)
    ndraw.ellipse((14, 14, 82, 82), outline=(255, 255, 255, 255), width=6)
    ndraw.pieslice((26, 26, 70, 70), start=45, end=295, fill=(255, 255, 255, 255))
    ndraw.ellipse((38, 28, 72, 62), fill=(0, 0, 0, 0))
    notif.save(os.path.join(RES_DIR, "drawable", "ic_stat_abrag.png"), "PNG")

    print("ANDROID_BLUE_ASSETS_GENERATED_OK")

if __name__ == "__main__":
    main()
