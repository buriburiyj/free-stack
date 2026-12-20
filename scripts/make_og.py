#!/usr/bin/env python3
"""free-stack OG 공유 이미지(1200x630) 생성 — 단정한 엔지니어링 툴 톤."""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "public", "og-image.png")

W, H = 1200, 630
BG = (247, 247, 245)
GRID = (235, 235, 230)
INK = (23, 25, 30)
TEXT2 = (75, 82, 97)
MUTED = (108, 115, 128)
FAINT = (147, 154, 166)
BORDER = (228, 229, 225)
BORDER2 = (207, 210, 204)
SURFACE = (255, 255, 255)
SOFT = (241, 241, 238)
ACCENT = (29, 85, 216)
OK = (11, 122, 75)

FONT_DIR = "/workspace/.fonts"
BOLD = os.path.join(FONT_DIR, "NanumSquareNeo-cBd.ttf")
REG = os.path.join(FONT_DIR, "NanumSquareNeo-bRg.ttf")
MONO = os.path.join(FONT_DIR, "DejaVuSansMono.ttf")
MONO_B = os.path.join(FONT_DIR, "DejaVuSansMono-Bold.ttf")


def font(path, size):
    return ImageFont.truetype(path, size)


def text_w(draw, s, f):
    box = draw.textbbox((0, 0), s, font=f)
    return box[2] - box[0]


def rounded(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def main():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    for x in range(0, W, 40):
        d.line([(x, 0), (x, H)], fill=GRID, width=1)
    for y in range(0, H, 40):
        d.line([(0, y), (W, y)], fill=GRID, width=1)
    d.rectangle([0, 0, W - 1, H - 1], outline=BORDER2, width=2)

    # brand
    d.rectangle([72, 54, 86, 68], fill=ACCENT)
    f_brand = font(MONO_B, 26)
    d.text((98, 44), "free-stack", font=f_brand, fill=INK)
    f_small = font(REG, 20)
    d.text((98 + text_w(d, "free-stack", f_brand) + 16, 48), "0원 풀스택 조합기", font=f_small, fill=MUTED)

    # headline
    f_h1 = font(BOLD, 50)
    f_h2 = font(BOLD, 96)
    d.text((70, 118), "카드 없이 조립하는", font=f_h1, fill=INK)
    d.text((66, 180), "0원 풀스택", font=f_h2, fill=INK)
    d.rectangle([72, 300, 470, 307], fill=ACCENT)

    f_sub = font(REG, 22)
    d.text((72, 326), "호스팅 · 백엔드 · DB · 인증 · 메일 · AI API", font=f_sub, fill=TEXT2)
    d.text((72, 358), "무료 티어 36종의 한도와 함정을 공식 문서로 확인", font=f_sub, fill=TEXT2)

    # stat chips
    chips = [("36", "무료 티어"), ("5", "카테고리"), ("4", "프리셋"), ("₩0", "월 비용")]
    cw, ch, gap = 128, 84, 12
    cx, cy = 72, 420
    f_val = font(MONO_B, 30)
    f_lab = font(REG, 15)
    for val, lab in chips:
        rounded(d, [cx, cy, cx + cw, cy + ch], 12, fill=SURFACE, outline=BORDER2, width=1)
        d.text((cx + 14, cy + 9), val, font=f_val, fill=INK)
        d.text((cx + 14, cy + 52), lab, font=f_lab, fill=MUTED)
        cx += cw + gap

    # bottom meta
    f_mono_s = font(MONO, 16)
    d.text((72, 532), "VERIFIED 2026-12-20  ·  NO CARD REQUIRED", font=f_mono_s, fill=MUTED)
    f_url = font(MONO_B, 20)
    d.text((72, 560), "yjun-free-stack.pages.dev", font=f_url, fill=ACCENT)
    f_note = font(REG, 16)
    d.text((72, 590), "스타터 설정 복사 · free-ai 자매 사이트 · 변동 이메일 알림", font=f_note, fill=FAINT)

    # right terminal card
    x0, y0, x1, y1 = 690, 104, 1150, 556
    rounded(d, [x0, y0 + 4, x1, y1 + 4], 18, fill=(238, 238, 234))
    rounded(d, [x0, y0, x1, y1], 18, fill=SURFACE, outline=BORDER2, width=1)
    d.rounded_rectangle([x0, y0, x1, y0 + 46], radius=18, fill=SOFT)
    d.rectangle([x0 + 1, y0 + 28, x1 - 1, y0 + 46], fill=SOFT)
    d.line([(x0, y0 + 46), (x1, y0 + 46)], fill=BORDER, width=1)
    f_head = font(MONO_B, 15)
    d.text((x0 + 20, y0 + 15), "stack --preset ai", font=f_head, fill=TEXT2)
    f_head_r = font(MONO, 13)
    d.text((x1 - 112, y0 + 17), "₩0 / month", font=f_head_r, fill=OK)

    rows = [
        ("HOSTING", "Cloudflare Pages"),
        ("BACKEND", "Cloudflare Workers"),
        ("DATABASE", "Cloudflare D1"),
        ("AUTH", "Clerk Hobby"),
        ("EMAIL", "Resend Free"),
        ("AI API", "Groq → Gemini"),
    ]
    f_k = font(MONO, 14)
    f_v = font(MONO_B, 15)
    ly = y0 + 70
    for k, v in rows:
        d.text((x0 + 22, ly), k, font=f_k, fill=MUTED)
        d.text((x0 + 118, ly), v, font=f_v, fill=INK)
        d.line([(x0 + 22, ly + 31), (x1 - 22, ly + 31)], fill=BORDER, width=1)
        ly += 50

    d.text((x0 + 22, ly + 8), "COST", font=f_k, fill=MUTED)
    d.text((x0 + 118, ly + 4), "₩0  (0 card)", font=font(MONO_B, 20), fill=OK)
    d.text((x0 + 22, ly + 44), "wrangler.toml  ·  .env.example  ·  copy", font=font(MONO, 13), fill=FAINT)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    img.save(OUT, "PNG", optimize=True)
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
