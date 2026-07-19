"""Render the vertical Tigray flag social promo used by the download page.

Requires Pillow and imageio-ffmpeg. The output is a silent 1080x1920 H.264 MP4
so creators can add a trending sound natively in TikTok, Reels, or Shorts.
"""

from __future__ import annotations

import math
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


WIDTH, HEIGHT = 1080, 1920
FPS, DURATION = 30, 12
RED = "#DA121A"
YELLOW = "#FCDD09"
DEEP_RED = "#650006"
CREAM = "#FFF8E8"

ROOT = Path(__file__).resolve().parents[1]
MEDIA_DIR = ROOT / "public" / "static" / "media"
VIDEO_PATH = MEDIA_DIR / "tigray-flag-social-promo.mp4"
POSTER_PATH = MEDIA_DIR / "tigray-flag-social-promo-poster.jpg"

FONT_REGULAR = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "segoeui.ttf"
FONT_SEMIBOLD = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "seguisb.ttf"
FONT_BOLD = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "segoeuib.ttf"


def font(size: int, weight: str = "regular") -> ImageFont.FreeTypeFont:
    path = {"regular": FONT_REGULAR, "semibold": FONT_SEMIBOLD, "bold": FONT_BOLD}[weight]
    return ImageFont.truetype(str(path), size)


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def ease(value: float) -> float:
    value = clamp(value)
    return value * value * (3 - 2 * value)


def fade_window(t: float, start: float, end: float, edge: float = 0.42) -> float:
    return ease((t - start) / edge) * ease((end - t) / edge)


def alpha_color(hex_color: str, alpha: float) -> tuple[int, int, int, int]:
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i : i + 2], 16) for i in (0, 2, 4)) + (int(255 * clamp(alpha)),)


def make_background() -> Image.Image:
    image = Image.new("RGB", (WIDTH, HEIGHT))
    pixels = image.load()
    top = (93, 0, 5)
    bottom = (218, 18, 26)
    for y in range(HEIGHT):
        ratio = y / (HEIGHT - 1)
        color = tuple(int(top[i] + (bottom[i] - top[i]) * ratio) for i in range(3))
        for x in range(WIDTH):
            pixels[x, y] = color

    pattern = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(pattern)
    for offset in range(-HEIGHT, WIDTH + HEIGHT, 150):
        draw.line((offset, 0, offset - HEIGHT, HEIGHT), fill=(252, 221, 9, 18), width=3)
    return Image.alpha_composite(image.convert("RGBA"), pattern)


def make_flag() -> Image.Image:
    flag = Image.new("RGB", (900, 600), RED)
    draw = ImageDraw.Draw(flag)
    draw.polygon([(0, 0), (0, 600), (386, 300)], fill=YELLOW)
    draw.polygon(
        [
            (638, 150),
            (638, 263),
            (738, 300),
            (638, 338),
            (638, 450),
            (583, 357),
            (487, 395),
            (547, 300),
            (487, 205),
            (583, 242),
        ],
        fill=YELLOW,
    )
    return flag


def rounded_image(image: Image.Image, radius: int, border: int = 0) -> Image.Image:
    rgba = image.convert("RGBA")
    mask = Image.new("L", rgba.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, rgba.width - 1, rgba.height - 1), radius=radius, fill=255)
    rgba.putalpha(mask)
    if border:
        outline = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
        ImageDraw.Draw(outline).rounded_rectangle(
            (border // 2, border // 2, rgba.width - border // 2 - 1, rgba.height - border // 2 - 1),
            radius=radius,
            outline=(255, 255, 255, 90),
            width=border,
        )
        rgba = Image.alpha_composite(rgba, outline)
    return rgba


BACKGROUND = make_background()
FLAG = make_flag()


def add_text(
    layer: Image.Image,
    text: str,
    y: int,
    size: int,
    color: str | tuple[int, int, int, int] = CREAM,
    weight: str = "bold",
    alpha: float = 1.0,
    spacing: int = 8,
    stroke: int = 0,
) -> None:
    draw = ImageDraw.Draw(layer)
    chosen_font = font(size, weight)
    fill = alpha_color(color, alpha) if isinstance(color, str) else color
    bbox = draw.multiline_textbbox((0, 0), text, font=chosen_font, spacing=spacing, align="center", stroke_width=stroke)
    x = (WIDTH - (bbox[2] - bbox[0])) // 2
    draw.multiline_text(
        (x, y),
        text,
        font=chosen_font,
        fill=fill,
        spacing=spacing,
        align="center",
        stroke_width=stroke,
        stroke_fill=(70, 0, 2, int(190 * alpha)),
    )


def add_pill(layer: Image.Image, text: str, center_y: int, alpha: float = 1.0) -> None:
    draw = ImageDraw.Draw(layer)
    chosen_font = font(29, "bold")
    bbox = draw.textbbox((0, 0), text, font=chosen_font)
    pill_width = bbox[2] - bbox[0] + 62
    left = (WIDTH - pill_width) // 2
    draw.rounded_rectangle(
        (left, center_y - 31, left + pill_width, center_y + 31),
        radius=31,
        fill=(75, 0, 3, int(178 * alpha)),
        outline=(252, 221, 9, int(115 * alpha)),
        width=2,
    )
    draw.text((WIDTH // 2, center_y), text, font=chosen_font, fill=(252, 221, 9, int(255 * alpha)), anchor="mm")


def paste_flag(layer: Image.Image, y: int, width: int, alpha: float = 1.0, angle: float = 0.0) -> None:
    height = int(width * 2 / 3)
    image = FLAG.resize((width, height), Image.Resampling.LANCZOS)
    image = rounded_image(image, 26, border=3)
    if angle:
        image = image.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
    if alpha < 1:
        image.putalpha(image.getchannel("A").point(lambda value: int(value * alpha)))

    shadow = Image.new("RGBA", (image.width + 80, image.height + 80), (0, 0, 0, 0))
    shadow_mask = Image.new("L", image.size, 0)
    shadow_mask.paste(image.getchannel("A"))
    blurred = shadow_mask.filter(ImageFilter.GaussianBlur(24))
    shadow.paste((30, 0, 0, int(150 * alpha)), (40, 46), blurred)
    x = (WIDTH - image.width) // 2
    layer.alpha_composite(shadow, (x - 40, y - 40))
    layer.alpha_composite(image, (x, y))


def add_feature_card(layer: Image.Image, y: int, label: str, detail: str, alpha: float) -> None:
    draw = ImageDraw.Draw(layer)
    left, right = 115, WIDTH - 115
    draw.rounded_rectangle(
        (left, y, right, y + 178),
        radius=34,
        fill=(255, 255, 255, int(235 * alpha)),
        outline=(252, 221, 9, int(110 * alpha)),
        width=2,
    )
    draw.rounded_rectangle((left + 28, y + 38, left + 176, y + 140), radius=23, fill=(218, 18, 26, int(255 * alpha)))
    draw.text((left + 102, y + 89), label, font=font(34, "bold"), fill=(252, 221, 9, int(255 * alpha)), anchor="mm")
    draw.text((left + 210, y + 67), detail.split("\n")[0], font=font(38, "bold"), fill=(49, 24, 24, int(255 * alpha)))
    draw.text((left + 210, y + 112), detail.split("\n")[1], font=font(27), fill=(105, 78, 78, int(255 * alpha)))


def render_frame(t: float) -> Image.Image:
    frame = BACKGROUND.copy()

    glow = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_x = int(WIDTH * (0.72 + 0.05 * math.sin(t * 0.7)))
    glow_draw.ellipse((glow_x - 440, 160, glow_x + 440, 1040), fill=(252, 221, 9, 35))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    frame = Image.alpha_composite(frame, glow)

    add_pill(frame, "TERNAFIT COMMUNITY RESOURCE", 115, 0.94)

    intro_alpha = fade_window(t, 0.0, 3.25)
    if intro_alpha > 0:
        offset = int(48 * (1 - ease(t / 0.75)))
        add_text(frame, "NO TIGRAY\nFLAG EMOJI?", 445 + offset, 100, alpha=intro_alpha, spacing=-2)
        add_text(
            frame,
            "We made high-quality icons\nfor our community.",
            790 + offset,
            48,
            color=YELLOW,
            weight="semibold",
            alpha=intro_alpha,
            spacing=12,
        )
        add_text(frame, "Stop using the wrong flag.", 1130, 39, alpha=intro_alpha * 0.86, weight="semibold")

    flag_alpha = fade_window(t, 2.75, 6.65)
    if flag_alpha > 0:
        movement = ease((t - 2.75) / 0.7)
        add_text(frame, "THIS IS THE REAL\nTIGRAY FLAG", 265, 65, color=YELLOW, alpha=flag_alpha, spacing=2)
        paste_flag(frame, int(590 + (1 - movement) * 120), 900, flag_alpha, 0.6 * math.sin(t * 1.6))
        add_text(frame, "Correct colors  •  Visible yellow star", 1370, 35, alpha=flag_alpha, weight="semibold")

    download_alpha = fade_window(t, 6.1, 9.55)
    if download_alpha > 0:
        add_text(frame, "DOWNLOAD IT FREE", 280, 83, color=YELLOW, alpha=download_alpha)
        add_text(frame, "Made for every platform", 395, 37, alpha=download_alpha * 0.86, weight="semibold")
        add_feature_card(frame, 570, "SVG", "Sharp at any size\nFor posts, profiles & websites", download_alpha)
        add_feature_card(frame, 790, "PNG", "1200 × 800 pixels\nReady for phones and social apps", download_alpha)
        add_feature_card(frame, 1010, "VIDEO", "Transparent overlays\nPlus this ready-made social promo", download_alpha)
        add_text(frame, "connect.ternafit.org/tigray-flag", 1395, 34, color=YELLOW, alpha=download_alpha, weight="semibold")

    finale_alpha = fade_window(t, 9.05, DURATION + 0.5)
    if finale_alpha > 0:
        paste_flag(frame, 300, 780, finale_alpha)
        add_text(frame, "USE THE REAL\nTIGRAY FLAG", 990, 91, color=YELLOW, alpha=finale_alpha, spacing=-2)
        add_text(frame, "Download  •  Share  •  Represent", 1260, 39, alpha=finale_alpha, weight="semibold")
        draw = ImageDraw.Draw(frame)
        draw.rounded_rectangle(
            (94, 1410, WIDTH - 94, 1532),
            radius=61,
            fill=(255, 255, 255, int(238 * finale_alpha)),
            outline=(252, 221, 9, int(180 * finale_alpha)),
            width=3,
        )
        draw.text(
            (WIDTH // 2, 1471),
            "connect.ternafit.org/tigray-flag",
            font=font(37, "bold"),
            fill=(112, 0, 5, int(255 * finale_alpha)),
            anchor="mm",
        )

    draw = ImageDraw.Draw(frame)
    draw.rounded_rectangle((72, 1800, WIDTH - 72, 1814), radius=7, fill=(255, 255, 255, 42))
    draw.rounded_rectangle((72, 1800, 72 + int((WIDTH - 144) * clamp(t / DURATION)), 1814), radius=7, fill=YELLOW)
    draw.text((WIDTH // 2, 1860), "FREE FOR THE TIGRAYAN COMMUNITY", font=font(25, "bold"), fill=(255, 255, 255, 190), anchor="mm")
    return frame.convert("RGB")


def main() -> None:
    try:
        import imageio_ffmpeg
    except ImportError as exc:
        raise SystemExit("Install imageio-ffmpeg before running this script.") from exc

    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    command = [
        ffmpeg,
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{WIDTH}x{HEIGHT}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "20",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-metadata",
        "title=Digital Tigray Flag Icons",
        "-metadata",
        "comment=Provided by Ternafit for the Tigrayan community worldwide",
        str(VIDEO_PATH),
    ]

    process = subprocess.Popen(command, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    assert process.stdin is not None
    for frame_number in range(FPS * DURATION):
        current_time = frame_number / FPS
        process.stdin.write(render_frame(current_time).tobytes())
        if frame_number % FPS == 0:
            print(f"Rendered {frame_number // FPS:02d}/{DURATION}s", flush=True)
    process.stdin.close()
    assert process.stderr is not None
    diagnostics = process.stderr.read().decode("utf-8", errors="replace")
    return_code = process.wait()
    if return_code:
        print(diagnostics, file=sys.stderr)
        raise SystemExit(return_code)

    render_frame(10.75).save(POSTER_PATH, quality=92, optimize=True, progressive=True)
    print(f"Created {VIDEO_PATH}")
    print(f"Created {POSTER_PATH}")


if __name__ == "__main__":
    main()
